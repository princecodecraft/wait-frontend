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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 p-6 bg-light-gray animate__animated animate__fadeInUp">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white p-4 shadow rounded-lg text-center block md:flex items-center"
        >
          <img src={card.image} alt={card.title} className="h-54 mx-auto mb-4" />
          <div className="flex flex-col">
            <h3 className="text-lg font-bold text-secondary">{card.title}</h3>
            <p className="text-secondary">{card.content}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CardGrid;
