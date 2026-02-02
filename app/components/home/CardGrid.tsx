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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 container mx-auto px-4 pb-10">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white p-6 rounded-lg shadow-sm border-t-4 border-emerald-500 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group"
        >
          <div className="bg-emerald-50 w-16 h-16 rounded-full flex items-center justify-center mb-6 text-emerald-600 mx-auto group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
            {/* Use a generic icon or the image if preferred. Keeping image for now but styled differently */}
            <img src={card.image} alt={card.title} className="h-10 w-10 object-contain filter " />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-3 text-center">{card.title}</h3>
          <p className="text-gray-600 text-sm leading-relaxed text-center">{card.content}</p>
        </div>
      ))}
    </div>
  );
};

export default CardGrid;
