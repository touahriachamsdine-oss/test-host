--
-- PostgreSQL database dump
--

\restrict b4BD22HPxTsEeZrrhS2BoU58TKAbo68g0boCPpCPlHZdRFca5YQCIA2wvBeWye2

-- Dumped from database version 15.19
-- Dumped by pg_dump version 15.19

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: audit_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_log (
    id bigint NOT NULL,
    user_id uuid,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id text NOT NULL,
    before_data jsonb,
    after_data jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: audit_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.audit_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: audit_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.audit_log_id_seq OWNED BY public.audit_log.id;


--
-- Name: domain_meta; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.domain_meta (
    slug text NOT NULL,
    label_en text NOT NULL,
    label_ar text NOT NULL,
    validation_status text DEFAULT 'TO_CHECK'::text NOT NULL,
    priority_tier text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.members (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    role_type text,
    student_serial text,
    college_id text,
    study_year smallint,
    specialty text,
    grade text,
    digest_opt_in boolean DEFAULT false
);


--
-- Name: page_views; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.page_views (
    id bigint NOT NULL,
    path text NOT NULL,
    startup_id text,
    locale text NOT NULL,
    member_id uuid,
    college_id text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: page_views_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.page_views_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: page_views_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.page_views_id_seq OWNED BY public.page_views.id;


--
-- Name: saved_startups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_startups (
    member_id uuid NOT NULL,
    startup_id text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: startup_flags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.startup_flags (
    startup_id text NOT NULL,
    member_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: startup_interests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.startup_interests (
    startup_id text NOT NULL,
    member_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: startup_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.startup_reports (
    id bigint NOT NULL,
    startup_id text NOT NULL,
    member_id uuid,
    reason text NOT NULL,
    note text,
    status text DEFAULT 'open'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    resolved_at timestamp with time zone,
    resolved_by text,
    CONSTRAINT startup_reports_reason_check CHECK ((reason = ANY (ARRAY['wrong_info'::text, 'translation'::text, 'broken_link'::text, 'duplicate'::text, 'other'::text]))),
    CONSTRAINT startup_reports_status_check CHECK ((status = ANY (ARRAY['open'::text, 'resolved'::text, 'dismissed'::text])))
);


--
-- Name: startup_reports_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.startup_reports_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: startup_reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.startup_reports_id_seq OWNED BY public.startup_reports.id;


--
-- Name: startup_translations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.startup_translations (
    startup_id text NOT NULL,
    locale text NOT NULL,
    name text NOT NULL,
    country text,
    sub_domain text,
    short_description text NOT NULL,
    technology text NOT NULL,
    why_relevant text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    history text,
    hq_city text,
    concept text,
    main_sellers jsonb,
    team_rec jsonb,
    build_approach text,
    product_issues jsonb,
    algeria_value text,
    CONSTRAINT startup_translations_locale_check CHECK ((locale = ANY (ARRAY['fr'::text, 'ar'::text])))
);


--
-- Name: startups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.startups (
    id text NOT NULL,
    name text NOT NULL,
    country text NOT NULL,
    domain text NOT NULL,
    sub_domain text,
    short_description text NOT NULL,
    technology text NOT NULL,
    year_founded integer,
    official_site text,
    source_url text,
    why_relevant text NOT NULL,
    priority text NOT NULL,
    status text NOT NULL,
    is_duplicate_2025 boolean DEFAULT false NOT NULL,
    submitted_by_team uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    submitted_by_team_code text,
    history text,
    hq_city text,
    latitude double precision,
    longitude double precision,
    concept text,
    main_sellers jsonb,
    team_rec jsonb,
    build_approach text,
    product_issues jsonb,
    algeria_value text,
    difficulty_score smallint,
    difficulty_breakdown jsonb,
    source_tier text,
    source_note text,
    CONSTRAINT startups_priority_check CHECK ((priority = ANY (ARRAY['A'::text, 'B'::text, 'C'::text]))),
    CONSTRAINT startups_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'verified'::text, 'rejected'::text])))
);


--
-- Name: teams; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.teams (
    code text NOT NULL,
    name text NOT NULL,
    domain_slug text NOT NULL,
    quota integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    role text NOT NULL,
    team_domain text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT users_role_check CHECK ((role = ANY (ARRAY['team'::text, 'reviewer'::text, 'admin'::text])))
);


--
-- Name: audit_log id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log ALTER COLUMN id SET DEFAULT nextval('public.audit_log_id_seq'::regclass);


--
-- Name: page_views id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.page_views ALTER COLUMN id SET DEFAULT nextval('public.page_views_id_seq'::regclass);


--
-- Name: startup_reports id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.startup_reports ALTER COLUMN id SET DEFAULT nextval('public.startup_reports_id_seq'::regclass);


--
-- Name: page_views page_views_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.page_views
    ADD CONSTRAINT page_views_pkey PRIMARY KEY (id);


--
-- Name: startup_flags startup_flags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.startup_flags
    ADD CONSTRAINT startup_flags_pkey PRIMARY KEY (startup_id, member_id);


--
-- Name: startup_interests startup_interests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.startup_interests
    ADD CONSTRAINT startup_interests_pkey PRIMARY KEY (startup_id, member_id);


--
-- Name: startup_reports startup_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.startup_reports
    ADD CONSTRAINT startup_reports_pkey PRIMARY KEY (id);


--
-- Name: idx_page_views_college; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_page_views_college ON public.page_views USING btree (college_id) WHERE (college_id IS NOT NULL);


--
-- Name: idx_page_views_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_page_views_created ON public.page_views USING btree (created_at DESC);


--
-- Name: idx_page_views_startup; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_page_views_startup ON public.page_views USING btree (startup_id) WHERE (startup_id IS NOT NULL);


--
-- Name: idx_startup_flags_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_startup_flags_created ON public.startup_flags USING btree (created_at DESC);


--
-- Name: idx_startup_interests_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_startup_interests_created ON public.startup_interests USING btree (created_at DESC);


--
-- Name: idx_startup_interests_member; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_startup_interests_member ON public.startup_interests USING btree (member_id);


--
-- Name: idx_startup_interests_startup; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_startup_interests_startup ON public.startup_interests USING btree (startup_id);


--
-- Name: idx_startup_reports_startup; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_startup_reports_startup ON public.startup_reports USING btree (startup_id);


--
-- Name: idx_startup_reports_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_startup_reports_status ON public.startup_reports USING btree (status, created_at DESC);


--
-- PostgreSQL database dump complete
--

\unrestrict b4BD22HPxTsEeZrrhS2BoU58TKAbo68g0boCPpCPlHZdRFca5YQCIA2wvBeWye2

