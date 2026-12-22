export default function Hero() {
    return (
        <section className="flex min-h-[80svh] flex-col items-center justify-center bg-[radial-gradient(circle_at_center,#1c1c1c,#000_70%)] px-4 py-20 text-center">
            <h1 className="font-heading text-6xl font-bold tracking-tight text-brand-red sm:text-8xl md:text-9xl">CONFESSIONS</h1>
            <p className="mt-6 text-2xl text-white md:text-3xl">Say the thing you’ve never said.</p>
            <p className="mt-3 max-w-md text-gray-300">
                No account, no name, no email. Some become short films, told by a voice that isn’t yours.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <a href="#write" className="bg-brand-red px-8 py-4 text-lg font-bold text-white hover:bg-red-800">
                    Write yours
                </a>
                <a href="#watch" className="border border-gray-500 px-8 py-4 text-lg font-bold text-white hover:border-white">
                    Watch one
                </a>
            </div>
        </section>
    );
}
