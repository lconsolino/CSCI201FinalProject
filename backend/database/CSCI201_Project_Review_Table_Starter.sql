INSERT INTO Reviews(location_id, user_id, noise_level, 
			seating_availability, has_wifi, has_restrooms, 
            has_outlets, near_metro, has_parking, has_bike_racks,
            rev_rating, comment) VALUES
            (1,1,1,2,1,1,1,0,0,1,4,
            'Leavey is a 24-hour library and the second
            floor is great for studying by yourself at night.'),
            (2,9,1,2,1,1,1,1,0,1,5,
            '5 stars because of architecture and noise level'),
            (3,5,2,3,1,1,1,0,1,0,4,
            'like a lot of cafes in ktown you must buy a drink/food 
            to study there. wifi there is kinda spotty i usually end
            up using my hotspot. theres also a indoor and outdoor seating,
            more outlets in the indoor seating');
INSERT INTO Reviews(location_id, user_id, noise_level, 
			seating_availability, has_wifi, has_restrooms, 
            has_outlets, near_metro, has_parking, has_bike_racks,
            rev_rating) VALUES
            (1,6,2,3,1,1,1,0,0,1,5);
UPDATE Users SET reviews_created = '1' WHERE user_id = 1;
UPDATE Users SET reviews_created = '1' WHERE user_id = 6;
UPDATE Users SET reviews_created = '1' WHERE user_id = 9;
UPDATE Users SET reviews_created = '1' WHERE user_id = 5;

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