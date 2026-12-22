import { useCallback, useMemo } from "react";
import { useSession } from "./use-session";

export const usePermissions = () => {
	const { data: session } = useSession();
	const permissionSet = useMemo(() => new Set(session?.permissions ?? []), [session]);
	const can = useCallback((permission: string) => permissionSet.has(permission), [permissionSet]);
	return { can };
};
