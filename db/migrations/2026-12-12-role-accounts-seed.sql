-- Idempotent seed for one secured account per role (bcrypt cost 12 hashes only; no plaintext passwords).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.users WHERE email = 'admin.lead@almulhim.dz') THEN
    UPDATE public.users SET name = 'Platform Admin', password_hash = '$2b$12$vHCRa3EoO4Uiv6lCgCWWYOY8bHJih1rzINZMNc71fLfltt4dCNd96', role = 'admin', team_domain = NULL, is_active = true WHERE email = 'admin.lead@almulhim.dz';
  ELSE
    INSERT INTO public.users (id, name, email, password_hash, role, team_domain, is_active) VALUES (gen_random_uuid(), 'Platform Admin', 'admin.lead@almulhim.dz', '$2b$12$vHCRa3EoO4Uiv6lCgCWWYOY8bHJih1rzINZMNc71fLfltt4dCNd96', 'admin', NULL, true);
  END IF;
  IF EXISTS (SELECT 1 FROM public.users WHERE email = 'reviewer.lead@almulhim.dz') THEN
    UPDATE public.users SET name = 'Lead Reviewer', password_hash = '$2b$12$wg5aY4BmyA12KhM17VTpPusNyJocGs0gxavlt3.CD7a9eRY1Xxdke', role = 'reviewer', team_domain = NULL, is_active = true WHERE email = 'reviewer.lead@almulhim.dz';
  ELSE
    INSERT INTO public.users (id, name, email, password_hash, role, team_domain, is_active) VALUES (gen_random_uuid(), 'Lead Reviewer', 'reviewer.lead@almulhim.dz', '$2b$12$wg5aY4BmyA12KhM17VTpPusNyJocGs0gxavlt3.CD7a9eRY1Xxdke', 'reviewer', NULL, true);
  END IF;
  IF EXISTS (SELECT 1 FROM public.users WHERE email = 'team.lead@almulhim.dz') THEN
    UPDATE public.users SET name = 'AI Team Lead', password_hash = '$2b$12$d8xik0VRr/T4fho8ntf.heGwzJBluFmw85eUc8YJpEcH7QDS60qSO', role = 'team', team_domain = 'ai-computing', is_active = true WHERE email = 'team.lead@almulhim.dz';
  ELSE
    INSERT INTO public.users (id, name, email, password_hash, role, team_domain, is_active) VALUES (gen_random_uuid(), 'AI Team Lead', 'team.lead@almulhim.dz', '$2b$12$d8xik0VRr/T4fho8ntf.heGwzJBluFmw85eUc8YJpEcH7QDS60qSO', 'team', 'ai-computing', true);
  END IF;
  IF EXISTS (SELECT 1 FROM public.members WHERE email = 'student.demo@almulhim.dz') THEN
    UPDATE public.members SET name = 'Yasmine Khelifi', password_hash = '$2b$12$O3E818xdeZ11Ijjss5QVYuykQASMIz4WviKpfzZmmtK0puKYVsXye', role_type = 'student', college_id = 'usthb', specialty = 'computer_science', study_year = 5, student_serial = '202631001', grade = NULL, is_banned = false WHERE email = 'student.demo@almulhim.dz';
  ELSE
    INSERT INTO public.members (id, name, email, password_hash, role_type, college_id, specialty, study_year, student_serial, grade, is_banned) VALUES (gen_random_uuid(), 'Yasmine Khelifi', 'student.demo@almulhim.dz', '$2b$12$O3E818xdeZ11Ijjss5QVYuykQASMIz4WviKpfzZmmtK0puKYVsXye', 'student', 'usthb', 'computer_science', 5, '202631001', NULL, false);
  END IF;
  INSERT INTO public.member_email_verifications (member_id, email_verified_at) SELECT id::text, now() FROM public.members WHERE email = 'student.demo@almulhim.dz' ON CONFLICT (member_id) DO UPDATE SET email_verified_at = now();
  IF EXISTS (SELECT 1 FROM public.members WHERE email = 'teacher.demo@almulhim.dz') THEN
    UPDATE public.members SET name = 'Dr. Karim Boudiaf', password_hash = '$2b$12$h4J4MWSbjwTPX.XMpW0kU.NJPJ9c18fRmFroCeXJ2j5uxIdbd.Vfa', role_type = 'teacher', college_id = 'esi-algiers', specialty = 'ai_ml', study_year = NULL, student_serial = NULL, grade = 'mca', is_banned = false WHERE email = 'teacher.demo@almulhim.dz';
  ELSE
    INSERT INTO public.members (id, name, email, password_hash, role_type, college_id, specialty, study_year, student_serial, grade, is_banned) VALUES (gen_random_uuid(), 'Dr. Karim Boudiaf', 'teacher.demo@almulhim.dz', '$2b$12$h4J4MWSbjwTPX.XMpW0kU.NJPJ9c18fRmFroCeXJ2j5uxIdbd.Vfa', 'teacher', 'esi-algiers', 'ai_ml', NULL, NULL, 'mca', false);
  END IF;
  INSERT INTO public.member_email_verifications (member_id, email_verified_at) SELECT id::text, now() FROM public.members WHERE email = 'teacher.demo@almulhim.dz' ON CONFLICT (member_id) DO UPDATE SET email_verified_at = now();
  IF EXISTS (SELECT 1 FROM public.members WHERE email = 'mentor.demo@almulhim.dz') THEN
    UPDATE public.members SET name = 'Nadia Benali', password_hash = '$2b$12$uTPwxdB0C8o0W6CCUVd.POWvy51iMsULAVkpBoJghWsZUIEv6LSn6', role_type = 'mentor', college_id = 'usthb', specialty = 'entrepreneurship', study_year = NULL, student_serial = NULL, grade = NULL, is_banned = false WHERE email = 'mentor.demo@almulhim.dz';
  ELSE
    INSERT INTO public.members (id, name, email, password_hash, role_type, college_id, specialty, study_year, student_serial, grade, is_banned) VALUES (gen_random_uuid(), 'Nadia Benali', 'mentor.demo@almulhim.dz', '$2b$12$uTPwxdB0C8o0W6CCUVd.POWvy51iMsULAVkpBoJghWsZUIEv6LSn6', 'mentor', 'usthb', 'entrepreneurship', NULL, NULL, NULL, false);
  END IF;
  INSERT INTO public.member_email_verifications (member_id, email_verified_at) SELECT id::text, now() FROM public.members WHERE email = 'mentor.demo@almulhim.dz' ON CONFLICT (member_id) DO UPDATE SET email_verified_at = now();
  IF EXISTS (SELECT 1 FROM public.members WHERE email = 'founder.demo@almulhim.dz') THEN
    UPDATE public.members SET name = 'Amine Mansouri', password_hash = '$2b$12$DPtWGxau.4PQdipO/P2koeVfrDnc/kGKUS8XiY.K42Hu1saJkf1Be', role_type = 'founder', college_id = 'enp-algiers', specialty = 'embedded_iot', study_year = NULL, student_serial = NULL, grade = NULL, is_banned = false WHERE email = 'founder.demo@almulhim.dz';
  ELSE
    INSERT INTO public.members (id, name, email, password_hash, role_type, college_id, specialty, study_year, student_serial, grade, is_banned) VALUES (gen_random_uuid(), 'Amine Mansouri', 'founder.demo@almulhim.dz', '$2b$12$DPtWGxau.4PQdipO/P2koeVfrDnc/kGKUS8XiY.K42Hu1saJkf1Be', 'founder', 'enp-algiers', 'embedded_iot', NULL, NULL, NULL, false);
  END IF;
  INSERT INTO public.member_email_verifications (member_id, email_verified_at) SELECT id::text, now() FROM public.members WHERE email = 'founder.demo@almulhim.dz' ON CONFLICT (member_id) DO UPDATE SET email_verified_at = now();
END $$;
