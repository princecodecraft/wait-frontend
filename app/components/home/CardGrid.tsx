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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 container mx-auto px-4 pb-16">
      {cards.map((card, index) => (
        <div
          key={index}
          className="group bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-500 ease-out hover:-translate-y-1 flex flex-col"
        >
          {/* Full width image container */}
          <div className="h-48 w-full overflow-hidden relative bg-emerald-50">
            <div className="absolute inset-0 bg-emerald-900/10 group-hover:bg-transparent transition-colors duration-300 z-10" />
            <img
              src={card.image}
              alt={card.title}
              className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
            />
          </div>

          <div className="p-6 flex flex-col flex-grow relative">
            {/* Decorative top border */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-teal-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />

            <h3 className="text-lg font-bold text-gray-800 mb-3 group-hover:text-emerald-700 transition-colors">
              {card.title}
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed mb-4 flex-grow">{card.content}</p>

            <button className="text-emerald-600 font-semibold text-sm flex items-center mt-auto group/btn">
              Learn more
              <span className="ml-1 transform group-hover/btn:translate-x-1 transition-transform">
                →
              </span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CardGrid;
