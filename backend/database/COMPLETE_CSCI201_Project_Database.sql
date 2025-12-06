DROP SCHEMA  if exists CSCI201_PROJECT_DATABASE; 
CREATE SCHEMA CSCI201_PROJECT_DATABASE;
USE CSCI201_PROJECT_DATABASE;
CREATE TABLE Users(
	user_id INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    user_name VARCHAR(30) NOT NULL,
    usc_email VARCHAR(40) NOT NULL,
    user_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviews_created INT DEFAULT '0',
    password VARCHAR(30) DEFAULT 'test'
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

INSERT INTO Locations(location_name, latitude, longitude, description) VALUES
		('Leavey Library', 34.021853773176474, -118.2828312850033, 'USC\'s 24-hour library'),
        ('Hoose Library of Philosophy', 34.01873699105632, -118.28660587049103, 'USC\'s library of philosophy'),
        ('Mi CAFE', 34.05303322158566, -118.29463183347997, 'A cute cafe in K-town that is great for studying'),
        ('Doheny Memorial Library', 34.02053331096119, -118.28369340464569, 'The historic Edward L. Doheny Jr. Memorial Library has served as an intellectual center and cultural treasure for generations. Created as a memorial to Edward L. Doheny Jr., this landmark building was USC\'s first freestanding library.'),
        ('Science & Engineering Library', 34.01983358673595, -118.28875648930212, 'USC\'s Science and Engeneering Library, located near the Viterbi Quad');

INSERT INTO Users(user_name, usc_email) VALUES 
	('jliu4408', 'jliu4408@usc.edu'),
	('ndoss', 'ndoss@usc,edu'),
	('kwu69229', 'kwu69229@usc.edu'),
    ('ryandinh', 'ryandinh@usc.edu'),
    ('vpang', 'vpang@usc.edu'),
    ('cjianrun', 'cjianrun@usc.edu'),
    ('morenoso', 'morenoso@usc.edu'),
    ('wensinge', 'wensinge@usc.edu'),
    ('lconsoli', 'lconsoli@usc.edu');

INSERT INTO Reviews(location_id, user_id, noise_level, 
			seating_availability, has_wifi, has_restrooms, 
            has_outlets, near_metro, has_parking, has_bike_racks,
            rev_rating, comment) VALUES
            (1,1,1,2,1,1,1,0,0,1,4,
            'Leavey is a 24-hour library and the second floor is great for studying by yourself at night.'),
            (2,9,1,2,1,1,1,1,0,1,5,
            '5 stars because of architecture and noise level'),
            (3,5,2,3,1,1,1,0,1,0,4,
            'like a lot of cafes in ktown you must buy a drink/food 
            to study there. wifi there is kinda spotty i usually end
            up using my hotspot. theres also a indoor and outdoor seating,
            more outlets in the indoor seating'),
            (4,8,1,3,1,1,1,0,0,1,4,'Great study spot! Quiet and has lots of seating.'),
            (5,8,1,3,1,1,1,1,0,1,5,'The study cubicles are very spacious and have plenty of outlets. It is also not very crowded usually.');
            
INSERT INTO Reviews(location_id, user_id, noise_level, 
			seating_availability, has_wifi, has_restrooms, 
            has_outlets, near_metro, has_parking, has_bike_racks,
            rev_rating) VALUES
            (1,6,2,3,1,1,1,0,0,1,5);
UPDATE Users SET reviews_created = '1' WHERE user_id = 1;
UPDATE Users SET reviews_created = '1' WHERE user_id = 6;
UPDATE Users SET reviews_created = '1' WHERE user_id = 9;
UPDATE Users SET reviews_created = '1' WHERE user_id = 5;
UPDATE Users SET reviews_created = '2' WHERE user_id = 8;

UPDATE Locations SET avg_noise = 1, avg_seating = 2, avg_wifi = 1,
				avg_restrooms = 1, avg_outlets = 1, avg_metro = 1, 
                avg_parking = 0, avg_bike_racks = 1, overall_rating = 5,
                num_reviews = 1 WHERE location_id = 2;
UPDATE Locations SET avg_noise = 2, avg_seating = 3, avg_wifi = 1,
				avg_restrooms = 1, avg_outlets = 1, avg_metro = 0, 
                avg_parking = 1, avg_bike_racks = 0, overall_rating = 4,
                num_reviews = 1 WHERE location_id = 3;
UPDATE Locations SET avg_noise = 1.5, avg_seating = 2.5, avg_wifi = 1,
				avg_restrooms = 1, avg_outlets = 1, avg_metro = 0, 
                avg_parking = 0, avg_bike_racks = 1, overall_rating = 4.5,
                num_reviews = 2 WHERE location_id = 1;
UPDATE Locations SET avg_noise = 1, avg_seating = 3, avg_wifi = 1,
				avg_restrooms = 1, avg_outlets = 1, avg_metro = 0, 
                avg_parking = 0, avg_bike_racks = 1, overall_rating = 4,
                num_reviews = 1 WHERE location_id = 4;
UPDATE Locations SET avg_noise = 1, avg_seating = 3, avg_wifi = 1,
				avg_restrooms = 1, avg_outlets = 1, avg_metro = 1, 
                avg_parking = 0, avg_bike_racks = 1, overall_rating = 5,
                num_reviews = 1 WHERE location_id = 5;