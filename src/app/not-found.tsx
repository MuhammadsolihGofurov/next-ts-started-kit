// Locale'siz yo'llar uchun (app/layout.tsx <html> bermaydi, shuning uchun o'z <html>)
"use client";

import NextError from "next/error";

export default function RootNotFound() {
	return (
		<html lang="uz">
			<body>
				<NextError statusCode={404} />
			</body>
		</html>
	);
}
