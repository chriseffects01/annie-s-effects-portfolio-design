import { NotificationToast } from "@/components/notification-toast";
import type { NotificationKind } from "@/components/notification-toast";

export type ContactToastProps = { kind: NotificationKind; message: string; onDismiss: () => void };
export function ContactToast(props: ContactToastProps) { return <NotificationToast {...props} />; }
