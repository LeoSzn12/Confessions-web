export default function FeaturedVideo() {
    return (
        <section id="watch" className="border-t border-gray-800 px-4 py-20">
            <div className="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-2">
                <video
                    className="mx-auto aspect-[9/16] w-full max-w-xs border border-gray-700 bg-black"
                    src="/videos/juicy_story_01.mp4"
                    poster="/videos/juicy_story_01.jpg"
                    controls
                    playsInline
                    preload="none"
                    aria-label="Confession video, 30 seconds, with captions on screen"
                />
                <div>
                    <h2 className="font-heading text-4xl text-white md:text-5xl">From a few lines to a short film</h2>
                    <ol className="mt-8 space-y-6 text-lg text-gray-300">
                        <li>
                            <strong className="text-white">You write it.</strong> Leave out names, places and anything that points to a real person.
                        </li>
                        <li>
                            <strong className="text-white">A person reads it.</strong> Nothing is published automatically.
                        </li>
                        <li>
                            <strong className="text-white">It becomes a video.</strong> An AI voice reads an edited version over a silhouette.
                        </li>
                    </ol>
                    <p className="mt-8 text-sm text-gray-400">We can’t check whether a story is true, so we don’t say that it is.</p>
                </div>
            </div>
        </section>
    );
}
