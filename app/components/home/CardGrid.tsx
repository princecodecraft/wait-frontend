const CardGrid = () => {
  const cards = [
    {
      title: 'Smart Inventory Tracking',
      content:
        'Real-time tracking using AI-driven sensors and cameras. Automatic updates on stock levels to prevent overstocking or stockouts.',
      image: '/images/smart-inventory-tracking.png',
    },
    {
      title: 'Intelligent Route Optimization',
      content:
        'Algorithms plan the shortest and most efficient picking paths, saving time and energy.',
      image: '/images/intelligent-route-optimization.png',
    },
    {
      title: 'Cost Reduction & Efficiency',
      content:
        'Reduce human errors, improve accuracy, and minimize operational costs with AI insights.',
      image: '/images/cost-reduction.png',
    },
    {
      title: 'Anomaly Detection & Quality Control',
      content: 'Computer vision systems identify damaged goods or misplaced items in real time.',
      image: '/images/qc.png',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 container mx-auto px-4 pb-16">
      {cards.map((card, index) => (
        <div
          key={index}
          className="group bg-white rounded-2xl border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)] transition-all duration-300 ease-in-out flex flex-row h-48 overflow-hidden"
        >
          {/* Image Section - 40% width */}
          <div className="w-2/5 relative overflow-hidden bg-gray-100">
            <img
              src={card.image}
              alt={card.title}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            {/* Overlay gradient for better text contrast if needed (optional, keeping clean for now) */}
          </div>

          {/* Content Section - 60% width */}
          <div className="w-3/5 p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-emerald-600 transition-colors duration-300 leading-tight mb-2 line-clamp-2">
                {card.title}
              </h3>
              <p className="text-gray-500 text-xs leading-relaxed line-clamp-3 font-medium">
                {card.content}
              </p>
            </div>

            <div className="mt-2 flex items-center text-sm font-semibold text-emerald-600 group/btn cursor-pointer">
              <span>Read more</span>
              <svg
                className="w-4 h-4 ml-2 transform transition-transform duration-300 group-hover/btn:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CardGrid;
