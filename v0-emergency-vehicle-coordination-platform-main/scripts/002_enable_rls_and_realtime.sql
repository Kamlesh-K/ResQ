-- Enable RLS on both tables with permissive policies
-- (No user auth required for this coordination tool)

ALTER TABLE public.ambulances ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all on ambulances" ON public.ambulances FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.traffic_signals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all on traffic_signals" ON public.traffic_signals FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime for ambulances and traffic_signals tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.ambulances;
ALTER PUBLICATION supabase_realtime ADD TABLE public.traffic_signals;
