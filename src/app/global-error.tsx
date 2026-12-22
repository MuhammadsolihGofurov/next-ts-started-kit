// Root layout ham yiqilganda. Provider'lar yo'q: matn qattiq yozilgan.
"use client";

interface GlobalErrorProps {
	error: Error & { digest?: string };
	reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
	return (
		<html lang="uz">
			<body
				style={{
					fontFamily: "system-ui, sans-serif",
					display: "grid",
					placeItems: "center",
					minHeight: "100vh",
					margin: 0
				}}>
				<main style={{ textAlign: "center" }}>
					<h1>Xatolik yuz berdi</h1>
					<button type="button" onClick={reset}>
						Qayta urinish
					</button>
				</main>
			</body>
		</html>
	);
}
