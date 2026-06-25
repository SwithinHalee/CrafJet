export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <main className="flex flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          Welcome to <span className="text-primary">CraftJet</span>
        </h1>
        <p className="max-w-md text-lg text-muted-foreground">
          Design and order custom printed products with our interactive canvas
          editor.
        </p>
        <a
          href="/products"
          className="rounded-full bg-primary px-6 py-3 text-primary-foreground font-medium transition-opacity hover:opacity-90"
        >
          Browse Products
        </a>
      </main>
    </div>
  );
}
