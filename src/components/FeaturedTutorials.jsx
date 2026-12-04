import TutorialCard from './TutorialCard';

function FeaturedTutorials() {
  const tutorials = [
    {
      image: '/tutorial1.webp',
      title: 'HTML Basics',
      description: 'Learn the fundamentals of creating webpages with HTML.',
      technology: 'JS6',
      rating: 5,
      username: 'Rhythm'
    },
    {
      image: '/tutorial2.webp',
      title: 'CSS Basics',
      description: 'Learn how CSS can be used to style your webpages.',
      technology: 'React Router',
      rating: 5,
      username: 'Rhythm'
    },
    {
      image: '/tutorial3.webp',
      title: 'JavaScript Basics',
      description: 'Learn the fundamentals of JavaScript programming.',
      technology: 'Express',
      rating: 4.9,
      username: 'Rhythm'
    }
  ];

  return (
    <section>
      <h2>Featured Tutorials</h2>

      <div className="tutorials">
        {tutorials.map((tutorial) => (
          <TutorialCard
            key={tutorial.title}
            image={tutorial.image}
            title={tutorial.title}
            description={tutorial.description}
            technology={tutorial.technology}
            rating={tutorial.rating}
            username={tutorial.username}
          />
        ))}
      </div>

      <button>See all tutorials</button>
    </section>
  );
}

export default FeaturedTutorials;