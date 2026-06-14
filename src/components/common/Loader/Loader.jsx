import "./Loader.css";

const Loader = () => {
  return (
    <div className="loader-container">
      <div className="ios-spinner">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="spinner-blade"></div>
        ))}
      </div>
      <p>Loading...</p>
    </div>
  );
};

export default Loader;