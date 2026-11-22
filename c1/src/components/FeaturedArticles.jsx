import ArticleCard from './ArticleCard';

function FeaturedArticles() {
  const articles = [
    {
      image: '/article1.webp',
      title: 'Getting Started with Coding',
      description: 'Learn the basics of programming and build your first project.',
      technology: 'React OR Vue',
      rating: 5,
      author: 'Rhythm'
    },
    {
      image: '/article2.webp',
      title: 'Understanding JavaScript',
      description: 'Explore important JavaScript concepts for beginners.',
      technology: 'NodeJS',
      rating: 5,
      author: 'Rhythm'
    },
    {
      image: '/article3.webp',
      title: 'Introduction to React',
      description: 'Learn how React components help build modern websites.',
      technology: 'React Hooks',
      rating: 5,
      author: 'Rhythm'
    }
  ];

  return (
    <section>
      <h2>Featured Articles</h2>

      <div className="articles">
        {articles.map((article) => (
          <ArticleCard
            key={article.title}
            image={article.image}
            title={article.title}
            description={article.description}
            technology={article.technology}
            rating={article.rating}
            author={article.author}
          />
        ))}
      </div>

      <button>See all articles</button>
    </section>
  );
}

export default FeaturedArticles;