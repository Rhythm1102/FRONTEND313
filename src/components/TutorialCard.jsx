function TutorialCard({
  image,
  title,
  description,
  technology,
  rating,
  username
}) {
  return (
    <div className="tutorial-card">
      <img src={image} alt={title} />

      <h3>{title}</h3>

      <p>{description}</p>

      <p>{technology}</p>

      <p> {rating}</p>

      <p>{username}</p>
    </div>
  );
}

export default TutorialCard;