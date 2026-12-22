import { notFound } from "next/navigation";

// Noma'lum yo'l → [locale]/not-found.tsx (tarjima va tema bilan)
export default function CatchAllPage() {
	notFound();
}
