function ArticleCard({
  image,
  title,
  description,
  technology,
  rating,
  author
}) {
  return (
    <div className="article-card">
      <img src={image} alt={title} />

      <h3>{title}</h3>

      <p>{description}</p>

      <p>{technology}</p>

      <p> {rating}</p>

      <p>{author}</p>
    </div>
  );
}

export default ArticleCard;