-- Execute only inside an isolated rollback-only fixture schema (the migration is rewritten to use that schema).
do $test$
declare
 owner1 uuid:='11111111-1111-4111-8111-111111111111'; owner2 uuid:='22222222-2222-4222-8222-222222222222';
 device1 uuid:='33333333-3333-4333-8333-333333333333'; device2 uuid:='44444444-4444-4444-8444-444444444444';
 tag1 text:='TAG-TESTCLAIM01'; tag2 text:='TAG-TESTCLAIM02'; tag3 text:='TAG-TESTCLAIM03';
 admin1 text:=repeat('a',64); admin2 text:=repeat('b',64);
 pw text:='password-real-123'; code1 text; code2 text; sess text; recovery text; r jsonb; draft1 jsonb;
begin
 perform set_config('request.jwt.claim.role','service_role',true);
 insert into tq_claim_test.tocaqui_admin_authorized_devices values(device1,owner1,null),(device2,owner2,null);
 insert into tq_claim_test.tocaqui_admin_device_sessions values(encode(extensions.digest(admin1,'sha256'),'hex'),device1,owner1,now()+interval '1 day'),(encode(extensions.digest(admin2,'sha256'),'hex'),device2,owner2,now()+interval '1 day');
 insert into tq_claim_test.tocaqui_admin_qr_cards values
 (tag1,owner1,jsonb_build_object('status','pending','trackingCode',tag1,'productType','pvc-horizontal','serialNumber','TQ-TEST1','history','[]'::jsonb),now()),
 (tag2,owner2,jsonb_build_object('status','pending','trackingCode',tag2,'productType','pvc-vertical','serialNumber','TQ-TEST2'),now()),
 (tag3,owner1,jsonb_build_object('status','active','trackingCode',tag3,'dynamicUrl','https://example.com/','productType','pvc-vertical'),now());
 r:=tq_claim_test.tocaqui_personal_card_action('prepare',tag2,admin1,'{"verified":true}');assert not (r->>'ok')::boolean,'cross owner';
 r:=tq_claim_test.tocaqui_personal_card_action('prepare',tag3,admin1,'{"verified":true}');assert not (r->>'ok')::boolean,'active forbidden';
 r:=tq_claim_test.tocaqui_personal_card_action('prepare',tag1,admin1,'{}');assert not (r->>'ok')::boolean,'physical proof required';
 r:=tq_claim_test.tocaqui_personal_card_action('prepare',tag1,admin1,'{"verified":true}');assert (r->>'ok')::boolean;code1:=r->>'code';
 r:=tq_claim_test.tocaqui_personal_card_action('prepare',tag1,admin1,'{"verified":true}');code2:=r->>'code';assert code1<>code2;
 r:=tq_claim_test.tocaqui_personal_card_action('claim',tag1,code1,jsonb_build_object('password',pw));assert not (r->>'ok')::boolean,'rotated code';
 r:=tq_claim_test.tocaqui_personal_card_action('claim',tag1,code2,jsonb_build_object('password',pw));assert (r->>'ok')::boolean;sess:=r->>'session';recovery:=r->>'recovery';assert length(sess)=64 and length(recovery)=32;
 r:=tq_claim_test.tocaqui_personal_card_action('claim',tag1,code2,jsonb_build_object('password',pw));assert not (r->>'ok')::boolean,'replay rejected';
 r:=tq_claim_test.tocaqui_personal_card_action('prepare',tag1,admin1,'{"verified":true}');assert not (r->>'ok')::boolean,'claimed protected';
 r:=tq_claim_test.tocaqui_personal_card_action('save',tag2,sess,'{}');assert not (r->>'ok')::boolean,'cross TAG';
 r:=tq_claim_test.tocaqui_personal_card_action('public',tag1);assert r->'profile'='null'::jsonb,'draft hidden';
 draft1:='{"category":"barberia","name":"Cliente Ficticio","headline":"Barbero","presentationVariant":"profession-v77"}';
 r:=tq_claim_test.tocaqui_personal_card_action('save',tag1,sess,draft1);assert (r->>'ok')::boolean;
 r:=tq_claim_test.tocaqui_personal_card_action('publish',tag1,sess,'{"consent":false}');assert not (r->>'ok')::boolean;
 r:=tq_claim_test.tocaqui_personal_card_action('publish',tag1,sess,'{"consent":true}');assert (r->>'ok')::boolean;
 assert (select data->>'serialNumber'='TQ-TEST1' and data->>'status'='active' and data->>'trackingCode'=tag1 from tq_claim_test.tocaqui_admin_qr_cards where id=tag1),'physical identity preserved';
 r:=tq_claim_test.tocaqui_personal_card_action('public',tag1);assert r->'profile'=draft1;
 r:=tq_claim_test.tocaqui_personal_card_action('save',tag1,sess,draft1||'{"name":"Nuevo nombre"}');assert (r->>'ok')::boolean;
 r:=tq_claim_test.tocaqui_personal_card_action('public',tag1);assert r->'profile'=draft1,'unpublished edit private';
 r:=tq_claim_test.tocaqui_personal_card_action('pause',tag1,sess);assert (r->>'ok')::boolean;
 r:=tq_claim_test.tocaqui_personal_card_action('public',tag1);assert r->'profile'='null'::jsonb;
 update tq_claim_test.personal_card_claims set attempts=12,attempt_window=now() where tag=tag1;
 r:=tq_claim_test.tocaqui_personal_card_action('login',tag1,'',jsonb_build_object('password',pw));assert not (r->>'ok')::boolean,'login rate limited';
 r:=tq_claim_test.tocaqui_personal_card_action('recover',tag1,recovery,jsonb_build_object('password','new-password-456'));assert (r->>'ok')::boolean;
 r:=tq_claim_test.tocaqui_personal_card_action('session',tag1,sess);assert not (r->>'ok')::boolean,'old token revoked';
 r:=tq_claim_test.tocaqui_personal_card_action('recover',tag1,recovery,jsonb_build_object('password',pw));assert not (r->>'ok')::boolean,'recovery replay';
 r:=tq_claim_test.tocaqui_personal_card_action('login',tag1,'',jsonb_build_object('password','new-password-456'));assert (r->>'ok')::boolean;sess:=r->>'session';
 update tq_claim_test.tocaqui_admin_qr_cards set data=data||'{"status":"pending","dynamicUrl":""}' where id=tag1;
 r:=tq_claim_test.tocaqui_personal_card_action('publish',tag1,sess,'{"consent":true}');assert not (r->>'ok')::boolean,'released card cannot be recovered';
 r:=tq_claim_test.tocaqui_personal_card_action('public',tag1);assert r->'profile'='null'::jsonb;
 r:=tq_claim_test.tocaqui_personal_card_action('prepare',tag2,admin2,'{"verified":true}');assert (r->>'ok')::boolean;
 r:=tq_claim_test.tocaqui_personal_card_action('revoke',tag2,admin2);assert (r->>'ok')::boolean;
 r:=tq_claim_test.tocaqui_personal_card_action('status',tag2);assert r->>'state'='unavailable';
end $test$;
select 'Personal card SQL security lifecycle passed' as result;
