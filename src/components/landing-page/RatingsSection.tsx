// components/landing/RatingSection.tsx
import Image from "next/image";

export default function RatingSection() {
  const testimonials = [
    { name: "Jane D.", rating: 5, image: "/users/jane.jpg" },
    { name: "Mark S.", rating: 4, image: "/users/mark.jpg" },
    { name: "Lisa K.", rating: 5, image: "/users/lisa.jpg" },
  ];

  return (
    <section className="mt-32 px-4 text-center">
      <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100">
        Loved by Marketers Worldwide
      </h2>
      <p className="mt-2 max-w-lg mx-auto text-muted-foreground">
        See what our users are saying about OptimetricsAI.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-6">
        {testimonials.map((user, idx) => (
          <div
            key={user.name}
            className="relative flex items-center gap-4 -ml-2 first:ml-0"
            style={{ zIndex: testimonials.length - idx }}
          >
            {/* User Image */}
            <div className="relative w-16 h-16 flex-shrink-0">
              <Image
                src={user.image}
                alt={user.name}
                fill
                className="rounded-full border-2 border-orange-500 dark:border-orange-400 shadow-md object-cover"
              />
            </div>
            {/* Rating and Name */}
            <div className="flex flex-col items-start">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {user.name}
              </p>
              <div className="flex">
                {Array.from({ length: 5 }, (_, i) => (
                  <svg
                    key={i}
                    className={`h-5 w-5 ${i < user.rating ? "text-yellow-400" : "text-gray-300 dark:text-gray-600"}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
