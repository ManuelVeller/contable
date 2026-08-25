-- =====================================================================
-- ESQUEMA DE BASE DE DATOS POSTGRESQL / SUPABASE: "CONTABLE"
-- Sistema Operativo de Gestión Integral para Estudio Contable
-- =====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------------
-- 1. TIPOS DE DATOS Y ENUMS STRICTOS
-- ---------------------------------------------------------------------
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'senior', 'semi-senior', 'junior');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE task_priority AS ENUM ('baja', 'media', 'alta', 'urgente');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE task_status AS ENUM ('backlog', 'pendiente', 'en_proceso', 'completado');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE objective_status AS ENUM ('pendiente', 'en_proceso', 'completado');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ---------------------------------------------------------------------
-- 2. TABLAS REQUERIDAS
-- ---------------------------------------------------------------------

-- A. ÁREAS OPERATIVAS (Impositiva/Fiscal, Laboral/Sueldos, Contable/Auditoría)
CREATE TABLE IF NOT EXISTS public.areas (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- B. PROFILES (Vinculados a auth.users de Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role user_role DEFAULT 'junior' NOT NULL,
    main_area_id VARCHAR(50) REFERENCES public.areas(id) ON DELETE RESTRICT NOT NULL,
    avatar_url TEXT,
    notes TEXT,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- C. CLIENTES / EMPRESAS
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    cuit VARCHAR(20) UNIQUE NOT NULL,
    business_name VARCHAR(200) NOT NULL,
    tax_condition VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- D. TAREAS OPERATIVAS (Kanban / Backlog)
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    area_id VARCHAR(50) REFERENCES public.areas(id) ON DELETE RESTRICT NOT NULL,
    client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE NOT NULL,
    assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_by UUID REFERENCES public.profiles(id) ON DELETE RESTRICT NOT NULL,
    priority task_priority DEFAULT 'media' NOT NULL,
    status task_status DEFAULT 'backlog' NOT NULL,
    fiscal_due_date DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- E. FICHERO Y TIME TRACKING (Fichaje de Jornada y Registro de Horas)
CREATE TABLE IF NOT EXISTS public.time_entries (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    area_id VARCHAR(50) REFERENCES public.areas(id) ON DELETE RESTRICT NOT NULL,
    entry_date DATE DEFAULT CURRENT_DATE NOT NULL,
    clock_in TIME NOT NULL,
    clock_out TIME,
    activity_description TEXT,
    total_hours NUMERIC(4, 2) DEFAULT 0.00 NOT NULL CHECK (total_hours >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- F. NOTAS E INDICACIONES DEL EQUIPO
CREATE TABLE IF NOT EXISTS public.team_notes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    area_id VARCHAR(50) REFERENCES public.areas(id) ON DELETE RESTRICT NOT NULL,
    content TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- G. OBJETIVOS Y SPRINTS DE TRABAJO
CREATE TABLE IF NOT EXISTS public.objectives (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    area_id VARCHAR(50) REFERENCES public.areas(id) ON DELETE RESTRICT NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    created_by UUID REFERENCES public.profiles(id) ON DELETE RESTRICT NOT NULL,
    start_date DATE DEFAULT CURRENT_DATE NOT NULL,
    due_date DATE NOT NULL,
    comments TEXT,
    status objective_status DEFAULT 'pendiente' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- H. SUB-ACTIVIDADES CHECKLIST DEL OBJETIVO
CREATE TABLE IF NOT EXISTS public.objective_subtasks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    objective_id UUID REFERENCES public.objectives(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    completed BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ---------------------------------------------------------------------
-- 3. ÍNDICES OPTIMIZADOS PARA CONSULTAS FRECUENTES
-- ---------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_profiles_main_area ON public.profiles(main_area_id);
CREATE INDEX IF NOT EXISTS idx_tasks_area_status ON public.tasks(area_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON public.tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_client ON public.tasks(client_id);
CREATE INDEX IF NOT EXISTS idx_time_entries_profile_date ON public.time_entries(profile_id, entry_date);
CREATE INDEX IF NOT EXISTS idx_time_entries_area ON public.time_entries(area_id);
CREATE INDEX IF NOT EXISTS idx_objectives_user_area ON public.objectives(user_id, area_id);
CREATE INDEX IF NOT EXISTS idx_subtasks_objective ON public.objective_subtasks(objective_id);

-- ---------------------------------------------------------------------
-- 4. SEGURIDAD ROW LEVEL SECURITY (RLS) Y POLÍTICAS
-- ---------------------------------------------------------------------

-- Habilitación de RLS en todas las tablas
ALTER TABLE public.areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.objectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.objective_subtasks ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS para `areas` (Lectura libre a autenticados, modificación solo admin)
CREATE POLICY "Lectura de áreas permitida a autenticados" ON public.areas
    FOR SELECT TO authenticated USING (true);

-- Políticas de RLS para `profiles`
CREATE POLICY "Lectura de perfiles permitida a autenticados" ON public.profiles
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Usuarios pueden actualizar su propio perfil o Admins todo" ON public.profiles
    FOR UPDATE TO authenticated USING (
        auth.uid() = id OR EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Políticas de RLS para `clients`
CREATE POLICY "Lectura de clientes a autenticados" ON public.clients
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Inserción/Modificación de clientes restringida a Admin y Senior" ON public.clients
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'senior')
        )
    );

-- Políticas de RLS para `tasks`
CREATE POLICY "Lectura de tareas por área del colaborador o Admin" ON public.tasks
    FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.profiles p 
            WHERE p.id = auth.uid() AND (p.role = 'admin' OR p.main_area_id = tasks.area_id)
        )
    );

CREATE POLICY "Creación/Edición de tareas por miembros del área o Admin" ON public.tasks
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.profiles p 
            WHERE p.id = auth.uid() AND (p.role = 'admin' OR p.main_area_id = tasks.area_id)
        )
    );

-- Políticas de RLS para `time_entries` (Prevención BOLA/IDOR)
CREATE POLICY "Usuarios pueden ver sus propios fichajes o Admin los de todos" ON public.time_entries
    FOR SELECT TO authenticated USING (
        profile_id = auth.uid() OR EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Usuarios solo pueden registrar/modificar sus propios fichajes" ON public.time_entries
    FOR INSERT TO authenticated WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Usuarios solo pueden actualizar sus propios fichajes" ON public.time_entries
    FOR UPDATE TO authenticated USING (profile_id = auth.uid());

-- Políticas de RLS para `objectives`
CREATE POLICY "Usuarios ven sus propios objetivos o Admins del sector" ON public.objectives
    FOR SELECT TO authenticated USING (
        user_id = auth.uid() OR EXISTS (
            SELECT 1 FROM public.profiles p 
            WHERE p.id = auth.uid() AND (p.role = 'admin' OR p.main_area_id = objectives.area_id)
        )
    );

CREATE POLICY "Creación de objetivos exclusiva para Admin" ON public.objectives
    FOR INSERT TO authenticated WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Actualización de estado por el asignado o Admin" ON public.objectives
    FOR UPDATE TO authenticated USING (
        user_id = auth.uid() OR EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Políticas de RLS para `objective_subtasks`
CREATE POLICY "Acceso a sub-actividades por participantes del objetivo" ON public.objective_subtasks
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.objectives o 
            WHERE o.id = objective_subtasks.objective_id 
            AND (o.user_id = auth.uid() OR EXISTS (
                SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
            ))
        )
    );

-- ---------------------------------------------------------------------
-- 5. DATOS SEMILLA DE INICIALIZACIÓN
-- ---------------------------------------------------------------------
INSERT INTO public.areas (id, name, description) VALUES
    ('impositiva', 'Impositiva / Fiscal', 'Liquidación de IVA, Ingresos Brutos, Convenio Multilateral y DDJJ Ganancias.'),
    ('laboral', 'Laboral / Sueldos', 'Liquidación de Sueldos CCT Comercio/UOCRA, Libro de Sueldos Digital y F.931 AFIP.'),
    ('contable', 'Contable / Auditoría', 'Cierre de Balances Anuales, Inventarios, Conciliaciones y Dictámenes IGJ.')
ON CONFLICT (id) DO NOTHING;
