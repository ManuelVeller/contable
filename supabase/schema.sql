-- =====================================================================
-- ESQUEMA COMPLETO DE BASE DE DATOS SUPABASE - ESTUDIO CONTABLE INTEGRAL
-- Incluye: Tablas, Roles, RLS (Row Level Security), Triggers y Seed Data
-- =====================================================================

-- 1. EXTENSIONES Y ENUMS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE user_role AS ENUM ('admin', 'rrhh', 'socio', 'senior', 'junior');
CREATE TYPE area_type AS ENUM ('impositiva', 'laboral', 'contable', 'societario', 'vencimientos', 'facturacion');
CREATE TYPE time_entry_status AS ENUM ('in_progress', 'completed', 'cancelled');

-- 2. TABLA DE PERFILES DE USUARIO (Sincronizado con auth.users de Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'junior',
    default_area area_type NOT NULL DEFAULT 'impositiva',
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TABLA DE CLIENTES Y EMPRESAS DEL ESTUDIO
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cuit TEXT UNIQUE NOT NULL,
    business_name TEXT NOT NULL, -- Razón Social
    tax_condition TEXT NOT NULL, -- RI, Monotributo, Exento
    contact_email TEXT,
    contact_phone TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. TABLA DE TURNOS DE TRABAJO ASIGNADOS (Calendario de Turnos Futuros)
CREATE TABLE IF NOT EXISTS public.work_shifts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    shift_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    assigned_area area_type NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. TABLA DE FICHAJES DIARIOS (Control de Ingreso y Egreso)
CREATE TABLE IF NOT EXISTS public.time_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
    clock_in TIMESTAMP WITH TIME ZONE NOT NULL,
    clock_out TIMESTAMP WITH TIME ZONE,
    status time_entry_status NOT NULL DEFAULT 'in_progress',
    total_worked_hours NUMERIC(5,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. TABLA DE REGISTROS DE ACTIVIDAD TIPO JIRA TEMPO (Línea de tiempo diaria)
CREATE TABLE IF NOT EXISTS public.time_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    time_entry_id UUID REFERENCES public.time_entries(id) ON DELETE CASCADE,
    log_date DATE NOT NULL DEFAULT CURRENT_DATE,
    start_time TIME NOT NULL, -- ej: 10:00
    end_time TIME NOT NULL,   -- ej: 11:30
    duration_minutes INTEGER GENERATED ALWAYS AS (
        EXTRACT(EPOCH FROM (end_time - start_time))/60
    ) STORED,
    description TEXT NOT NULL, -- ej: "Reunión con Marketing"
    area area_type NOT NULL,
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. TABLA DE TAREAS Y VENCIMIENTOS POR ÁREA
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    area area_type NOT NULL,
    client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    due_date DATE NOT NULL,
    status TEXT CHECK (status IN ('pendiente', 'en_proceso', 'revisada', 'completada')) DEFAULT 'pendiente',
    priority TEXT CHECK (priority IN ('alta', 'media', 'baja')) DEFAULT 'media',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================================
-- ROW LEVEL SECURITY (RLS) - SEGURIDAD Y RESTRICCIÓN DE ACCESOS
-- =====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_logs ENABLE ROW LEVEL SECURITY;

-- Política 1: Todos los usuarios pueden ver los clientes y tareas
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Acceso total a clientes para usuarios autenticados" ON public.clients FOR SELECT USING (true);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Ver tareas del estudio" ON public.tasks FOR SELECT USING (true);

-- Política 2: Perfiles - Los usuarios pueden ver su perfil; Admin y RRHH pueden ver y modificar todos
CREATE POLICY "Lectura de perfiles propios o por Admin/RRHH" ON public.profiles
    FOR SELECT USING (
        auth.uid() = id OR 
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'rrhh')
        )
    );

CREATE POLICY "Modificación de perfiles solo Admin/RRHH" ON public.profiles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'rrhh')
        )
    );

-- Política 3: Panel de Gente / Turnos / Fichajes - Restringido para consulta de RRHH/Admin en toda la empresa
CREATE POLICY "Gestión de fichajes propios" ON public.time_entries
    FOR ALL USING (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'rrhh')
        )
    );

CREATE POLICY "Gestión de Tempo Logs propios o por Admin/RRHH" ON public.time_logs
    FOR ALL USING (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'rrhh')
        )
    );

CREATE POLICY "Gestión de Turnos por Admin/RRHH" ON public.work_shifts
    FOR ALL USING (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'rrhh')
        )
    );

-- =====================================================================
-- SEED DATA (DATOS DEMO PARA PRUEBAS E INICIALIZACIÓN)
-- =====================================================================

-- Clientes Demo
INSERT INTO public.clients (id, cuit, business_name, tax_condition, contact_email) VALUES
('c1111111-1111-1111-1111-111111111111', '30-71234567-8', 'TechCorp Argentina S.A.', 'Responsable Inscripto', 'contacto@techcorp.com.ar'),
('c2222222-2222-2222-2222-222222222222', '30-68912345-4', 'Distribuidora del Sur SRL', 'Responsable Inscripto', 'admin@delsur.com.ar'),
('c3333333-3333-3333-3333-333333333333', '20-34567890-9', 'Estudio de Diseño Creativo', 'Monotributo', 'info@estudiocreativo.io')
ON CONFLICT (cuit) DO NOTHING;

-- Perfiles Demo
INSERT INTO public.profiles (id, email, full_name, role, default_area) VALUES
('u1111111-1111-1111-1111-111111111111', 'admin@estudiocontable.com', 'Dra. Valeria Gómez (Socia / Admin)', 'admin', 'impositiva'),
('u2222222-2222-2222-2222-222222222222', 'rrhh@estudiocontable.com', 'Lic. Martin Peralta (Gerente RRHH)', 'rrhh', 'laboral'),
('u3333333-3333-3333-3333-333333333333', 'junior@estudiocontable.com', 'Carlos Benítez (Analista Junior)', 'junior', 'contable')
ON CONFLICT (email) DO NOTHING;

-- Datos de Fichado e Historial Tempo para el 23/08/2026
INSERT INTO public.time_entries (id, user_id, entry_date, clock_in, clock_out, status, total_worked_hours) VALUES
('e1111111-1111-1111-1111-111111111111', 'u3333333-3333-3333-3333-333333333333', '2026-08-23', '2026-08-23 08:00:00-03', '2026-08-23 16:30:00-03', 'completed', 8.50)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.time_logs (user_id, time_entry_id, log_date, start_time, end_time, description, area, client_id) VALUES
('u3333333-3333-3333-3333-333333333333', 'e1111111-1111-1111-1111-111111111111', '2026-08-23', '08:00', '10:00', 'Ingreso y revisión de liquidaciones IVA AFIP', 'impositiva', 'c1111111-1111-1111-1111-111111111111'),
('u3333333-3333-3333-3333-333333333333', 'e1111111-1111-1111-1111-111111111111', '2026-08-23', '10:00', '11:30', 'Reunión con Marketing y propuesta cliente nuevo', 'contable', 'c3333333-3333-3333-3333-333333333333'),
('u3333333-3333-3333-3333-333333333333', 'e1111111-1111-1111-1111-111111111111', '2026-08-23', '12:00', '14:30', 'Liquidación Formulario 931 Sueldos Convenio Comercio', 'laboral', 'c2222222-2222-2222-2222-222222222222'),
('u3333333-3333-3333-3333-333333333333', 'e1111111-1111-1111-1111-111111111111', '2026-08-23', '14:30', '16:30', 'Auditoría de arqueo de caja y asientos de cierre', 'contable', 'c1111111-1111-1111-1111-111111111111')
ON CONFLICT (id) DO NOTHING;

-- Turnos Futuros para Agosto/Septiembre 2026
INSERT INTO public.work_shifts (user_id, shift_date, start_time, end_time, assigned_area, notes) VALUES
('u3333333-3333-3333-3333-333333333333', '2026-08-24', '08:00', '17:00', 'impositiva', 'Cierre DDJJ IVA'),
('u3333333-3333-3333-3333-333333333333', '2026-08-25', '08:00', '17:00', 'laboral', 'Presentación F.931 AFIP'),
('u3333333-3333-3333-3333-333333333333', '2026-08-26', '08:00', '17:00', 'contable', 'Balance Anual TechCorp'),
('u3333333-3333-3333-3333-333333333333', '2026-08-27', '08:00', '17:00', 'vencimientos', 'Presentación IIBB Convenio Multilateral'),
('u3333333-3333-3333-3333-333333333333', '2026-08-28', '08:00', '17:00', 'societario', 'Trámite IGJ Estatutos')
ON CONFLICT (id) DO NOTHING;
