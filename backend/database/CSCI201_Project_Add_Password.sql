
USE CSCI201_Project_Database;
ALTER TABLE Users ADD password VARCHAR(30);
UPDATE Users SET password = 'test' WHERE user_id > 0;
