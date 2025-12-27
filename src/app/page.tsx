import { HydrateClient } from "@/trpc/server";

export default function Home() {
	return (
		<HydrateClient>
			<main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-white">
				<h1 className="text-4xl font-bold">Mind Journey</h1>
			</main>
		</HydrateClient>
	);
}
