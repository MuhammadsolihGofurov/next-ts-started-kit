import { useCallback, useEffect, useRef } from "react";

export const useDebouncedCallback = <TArgs extends unknown[]>(
	callback: (...args: TArgs) => void,
	delay: number
) => {
	const callbackRef = useRef(callback);
	const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	useEffect(() => {
		callbackRef.current = callback;
	});

	useEffect(() => () => clearTimeout(timerRef.current), []);

	return useCallback(
		(...args: TArgs) => {
			clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() => callbackRef.current(...args), delay);
		},
		[delay]
	);
};
