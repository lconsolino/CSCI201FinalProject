DROP SCHEMA  if exists CSCI201_PROJECT_DATABASE; 
CREATE SCHEMA CSCI201_PROJECT_DATABASE;
USE CSCI201_PROJECT_DATABASE;
CREATE TABLE Users(
	user_id INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    user_name VARCHAR(30) NOT NULL,
    usc_email VARCHAR(16) NOT NULL,
    user_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviews_created INT DEFAULT '0'
);
CREATE TABLE Locations(
	location_id INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    location_name VARCHAR(100) NOT NULL,
    latitude FLOAT NOT NULL,
    longitude FLOAT NOT NULL,
    description VARCHAR(500),
    avg_wifi FLOAT,
    avg_restrooms FLOAT,
    avg_outlets FLOAT,
    avg_metro FLOAT,
    avg_parking FLOAT,
    avg_bike_racks FLOAT,
    avg_noise FLOAT,
    avg_seating FLOAT,
    overall_rating FLOAT,
    num_reviews INT DEFAULT '0'
);

CREATE TABLE Reviews(
	review_id INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    location_id INT NOT NULL,
    user_id  INT NOT NULL,
    noise_level INT NOT NULL,
    seating_availability INT NOT NULL,
    has_wifi BOOL NOT NULL,
    has_restrooms BOOL NOT NULL,
    has_outlets BOOL NOT NULL,
    near_metro BOOL NOT NULL,
    has_parking BOOL NOT NULL,
    has_bike_racks BOOL NOT NULL,
    rev_rating INT NOT NULL,
    comment VARCHAR(500),
    rev_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(location_id) REFERENCES Locations(location_id),
    FOREIGN KEY(user_id) REFERENCES Users(user_id)
);

    