import { Toaster } from "@/components/ui/sonner";

export default function MainLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<>
			{children}
			<Toaster
				position="bottom-right"
				toastOptions={{
					classNames: {
						toast:
							"bg-zinc-900/95 backdrop-blur-xl border-white/10 text-zinc-100",
						description: "text-zinc-400",
					},
				}}
			/>
		</>
	);
}
