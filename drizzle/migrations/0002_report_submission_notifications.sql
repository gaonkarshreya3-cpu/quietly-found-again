ALTER TABLE public.notifications ADD COLUMN event_type text;
CREATE UNIQUE INDEX notification_report_submission_once ON public.notifications(user_id, report_id) WHERE event_type = 'report_submitted';
CREATE OR REPLACE FUNCTION public.notify_report_submission() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.notifications(user_id, title, report_id, event_type)
  VALUES (NEW.owner_id, initcap(NEW.kind) || ' report submitted: ' || NEW.title || ' · ' || NEW.category || ' · ' || NEW.location || ' · Submitted ' || to_char(NEW.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI') || ' UTC', NEW.id, 'report_submitted')
  ON CONFLICT (user_id, report_id) WHERE event_type = 'report_submitted' DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.notify_report_submission() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER report_submission_notification AFTER INSERT ON public.reports FOR EACH ROW EXECUTE FUNCTION public.notify_report_submission();