import { SurahReaderClient } from "./SurahReaderClient";

export function generateStaticParams() {
  return Array.from({ length: 114 }, (_, i) => ({
    id: String(i + 1),
  }));
}

export default async function SurahReaderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SurahReaderClient id={id} />;
}
