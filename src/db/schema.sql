-- Create user_profiles table
CREATE TABLE user_profiles (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    email TEXT,
    "profileImage" TEXT,
    cities TEXT[] DEFAULT '{}',
    skills TEXT[] DEFAULT '{}',
    about TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create jobs table
CREATE TABLE jobs (
  "jobId" BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "customerName" TEXT NOT NULL,
  "customerPhone" TEXT NOT NULL,
  "customerAddress" TEXT NOT NULL,
  "jobSource" TEXT NOT NULL,
  "jobType" TEXT NOT NULL,
  "status" TEXT DEFAULT 'PENDING',
  "scheduleDate" TIMESTAMPTZ NOT NULL,
  "arrivalTime" TEXT NOT NULL,
  "technicianId" BIGINT REFERENCES user_profiles(id),
  "technicianName" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create invoices table
CREATE TABLE invoices (
  "invoiceId" BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "jobId" BIGINT NOT NULL REFERENCES jobs("jobId") ON DELETE CASCADE,
  "customerName" TEXT NOT NULL,
  "totalAmount" NUMERIC NOT NULL CHECK ("totalAmount" >= 0),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Paid', 'Pending', 'Overdue', 'Cancelled')),
  "lineItems" JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on jobId for faster lookups
CREATE INDEX idx_invoices_jobId ON invoices("jobId");
CREATE INDEX idx_invoices_status ON invoices(status);

-- Create payments table
CREATE TABLE payments (
  "paymentId" BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "invoiceId" BIGINT NOT NULL REFERENCES invoices("invoiceId") ON DELETE CASCADE,
  amount NUMERIC NOT NULL CHECK (amount >= 0),
  "paymentMethod" TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  "transactionDate" TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX idx_payments_invoiceId ON payments("invoiceId");
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_transactionDate ON payments("transactionDate");

-- Create parts table
CREATE TABLE parts (
  "partId" BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "jobId" BIGINT NOT NULL REFERENCES jobs("jobId") ON DELETE CASCADE,
  "partName" TEXT NOT NULL,
  cost NUMERIC NOT NULL CHECK (cost >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on jobId for faster lookups
CREATE INDEX idx_parts_jobId ON parts("jobId");

-- Create community_members table
CREATE TABLE community_members (
  "memberId" BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "userId" BIGINT NOT NULL UNIQUE REFERENCES user_profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  "commissionRate" NUMERIC NOT NULL DEFAULT 0 CHECK ("commissionRate" >= 0 AND "commissionRate" <= 100),
  "requestStatus" TEXT NOT NULL DEFAULT 'Pending' CHECK ("requestStatus" IN ('Pending', 'Approved', 'Rejected', 'Active', 'Inactive')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on userId for faster lookups
CREATE INDEX idx_community_members_userId ON community_members("userId");
CREATE INDEX idx_community_members_role ON community_members(role);
CREATE INDEX idx_community_members_requestStatus ON community_members("requestStatus");

-- Create job_estimates table
CREATE TABLE job_estimates (
  "estimateId" BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "jobId" BIGINT NOT NULL REFERENCES jobs("jobId") ON DELETE CASCADE,
  "estimatedAmount" NUMERIC NOT NULL CHECK ("estimatedAmount" >= 0),
  items JSONB DEFAULT '[]'::jsonb,
  "termsAndConditions" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on jobId for faster lookups
CREATE INDEX idx_job_estimates_jobId ON job_estimates("jobId");

-- Create performance_reports table
CREATE TABLE performance_reports (
  "reportId" BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "userId" BIGINT NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  "startDate" TIMESTAMPTZ NOT NULL,
  "endDate" TIMESTAMPTZ NOT NULL,
  "jobMetrics" JSONB DEFAULT '{}'::jsonb,
  "reportType" TEXT NOT NULL DEFAULT 'General',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX idx_performance_reports_userId ON performance_reports("userId");
CREATE INDEX idx_performance_reports_dates ON performance_reports("startDate", "endDate");
CREATE INDEX idx_performance_reports_reportType ON performance_reports("reportType");

-- Create wallet_transactions table
CREATE TABLE wallet_transactions (
  "transactionId" BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "userId" BIGINT NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL CHECK (amount > 0),
  "transactionType" TEXT NOT NULL CHECK ("transactionType" IN ('Deposit', 'Payment', 'Withdrawal', 'Refund', 'Commission')),
  "transactionDate" TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX idx_wallet_transactions_userId ON wallet_transactions("userId");
CREATE INDEX idx_wallet_transactions_type ON wallet_transactions("transactionType");
CREATE INDEX idx_wallet_transactions_date ON wallet_transactions("transactionDate");

-- Create user_settings table

-- Create user_settings table
CREATE TABLE user_settings (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "userId" BIGINT NOT NULL UNIQUE REFERENCES user_profiles(id) ON DELETE CASCADE,
  "defaultInvoiceTemplate" TEXT DEFAULT 'standard',
  "jobSources" JSONB DEFAULT '[]'::jsonb,
  "technicianDetails" JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on userId for faster lookups
CREATE INDEX idx_user_settings_userId ON user_settings("userId");

-- Enable Row Level Security (RLS)
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;

-- Create policies (modify as needed for production security)
CREATE POLICY "Public full access to jobs" ON jobs FOR ALL USING (true);
CREATE POLICY "Public full access to profiles" ON user_profiles FOR ALL USING (true);
CREATE POLICY "Public full access to invoices" ON invoices FOR ALL USING (true);
CREATE POLICY "Public full access to payments" ON payments FOR ALL USING (true);
CREATE POLICY "Public full access to parts" ON parts FOR ALL USING (true);
CREATE POLICY "Public full access to community_members" ON community_members FOR ALL USING (true);
CREATE POLICY "Public full access to job_estimates" ON job_estimates FOR ALL USING (true);
CREATE POLICY "Public full access to user_settings" ON user_settings FOR ALL USING (true);
CREATE POLICY "Public full access to performance_reports" ON performance_reports FOR ALL USING (true);
CREATE POLICY "Public full access to wallet_transactions" ON wallet_transactions FOR ALL USING (true);
