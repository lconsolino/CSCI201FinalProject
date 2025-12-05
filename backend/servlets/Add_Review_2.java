package servlets;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import com.google.gson.*;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@WebServlet("/add_review_2")
public class Add_Review_2 extends HttpServlet {

	private static final long serialVersionUID = 1L;
	public void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException{
		
		try {
			String content_type = request.getContentType();
			if(!content_type.equals("application/json")) {
				response.sendError(HttpServletResponse.SC_UNSUPPORTED_MEDIA_TYPE, 
				        "Invalid content type");
				        return;
			}
			
			BufferedReader reader = request.getReader();
	        Gson gson = new Gson();
	        Input input = gson.fromJson(reader, Input.class);
	
		   
			String user_id = input.user_id;
			String location_id = input.location_id;
			String noise_level = input.noise_level;
			String seating_availability = input.seating_availability;
			String has_wifi = input.has_wifi;
			String has_restrooms = input.has_restrooms;
			String has_outlets = input.has_outlets;
			String near_metro = input.near_metro;
			String has_parking = input.has_parking;
			String has_bike_racks =  input.has_bike_racks;
			String rev_rating = input.rev_rating;
			String comment = input.comment;
			
			
			response.setContentType("application/json");
			PrintWriter pr = response.getWriter();
			Connection conn = null;
			Statement st = null;
			ResultSet rs = null;
			try {
				Class.forName("com.mysql.cj.jdbc.Driver");
				conn = DriverManager.getConnection("jdbc:mysql://localhost/CSCI201_PROJECT_DATABASE?user=root&password=root");
				
				PreparedStatement ps = conn.prepareStatement("INSERT INTO "
						+ "Reviews(location_id,user_id,noise_level,seating_availability,has_wifi,has_restrooms,"
						+ " has_outlets,near_metro,has_parking,has_bike_racks,rev_rating, comment) "
						+ "VALUES (?,?,?,?,?,?,?,?,?,?,?,?)");
				
				ps.setString(1, location_id);
				ps.setString(2, user_id);
				ps.setString(3, noise_level);
				ps.setString(4, seating_availability);
				ps.setString(5, has_wifi);
				ps.setString(6, has_restrooms);
				ps.setString(7, has_outlets);
				ps.setString(8, near_metro);
				ps.setString(9, has_parking);
				ps.setString(10, has_bike_racks);
				ps.setString(11, rev_rating);
				ps.setString(12, comment);
	
				
				ps.executeUpdate();
				
				PreparedStatement ps2 = conn.prepareStatement("SELECT avg_wifi, avg_restrooms, avg_outlets, avg_metro, "
						+ "avg_parking, avg_bike_racks, avg_noise, avg_seating, overall_rating, num_reviews FROM Locations "
						+ " WHERE location_id = ? ");
				
				ps2.setInt(1, Integer.parseInt(location_id));
				
				
				rs = ps2.executeQuery();
				
	
				if(rs.next()) {
					int num_reviews = rs.getInt("num_reviews");
					if(num_reviews == 0) {
						
	
						PreparedStatement ps3 = conn.prepareStatement("UPDATE Locations SET avg_wifi= ?, avg_restrooms=?, avg_outlets = ?, avg_metro =?,"
								+ "avg_parking = ?, avg_bike_racks = ?, avg_noise = ?, avg_seating = ?, overall_rating = ?, num_reviews = ? "
								+ "WHERE location_id = ? ");
	
						ps3.setString(1, has_wifi);
						ps3.setString(2, has_restrooms);
						ps3.setString(3, has_outlets);
						ps3.setString(4, near_metro);
						ps3.setString(5, has_parking);
						ps3.setString(6, has_bike_racks);
						ps3.setString(7, noise_level);
						ps3.setString(8, seating_availability);
						ps3.setString(9, rev_rating);
						ps3.setInt(10, 1);
						ps3.setString(11, location_id);
	
						ps3.executeUpdate();
	
						PreparedStatement query_user = conn.prepareStatement("SELECT reviews_created FROM Users WHERE user_id = ?");
						query_user.setString(1, user_id);
						rs = query_user.executeQuery();
						
						rs.next();
						int new_rev_created = rs.getInt("reviews_created") + 1;
						
						PreparedStatement update_user = conn.prepareStatement("UPDATE Users SET reviews_created = ? WHERE user_id = ?");
						update_user.setInt(1, new_rev_created);
						update_user.setString(2, user_id);
						update_user.executeUpdate();
						
						}
					else{
						float old_wifi = rs.getFloat("avg_wifi");
						float old_restrooms = rs.getFloat("avg_restrooms");
						float old_outlets = rs.getFloat("avg_outlets");
						float old_metro = rs.getFloat("avg_metro");
						float old_parking = rs.getFloat("avg_parking");
						float old_bike_racks = rs.getFloat("avg_bike_racks");
						float old_noise_level = rs.getFloat("avg_noise");
						float old_seating_availibility = rs.getFloat("avg_seating");
						float old_overall_rating = rs.getFloat("overall_rating");
						int old_num_reviews = rs.getInt("num_reviews");
						
						
						int new_num_reviews = old_num_reviews +1;
						
						float new_wifi = ((old_wifi*old_num_reviews)+Integer.parseInt(has_wifi))/(new_num_reviews);
						float new_restrooms = ((old_restrooms*old_num_reviews)+Integer.parseInt(has_restrooms))/(new_num_reviews);
						float new_outlets = ((old_outlets*old_num_reviews)+Integer.parseInt(has_outlets))/(new_num_reviews);
						float new_metro = ((old_metro*old_num_reviews)+Integer.parseInt(near_metro))/(new_num_reviews);
						float new_parking = ((old_parking*old_num_reviews)+Integer.parseInt(has_parking))/(new_num_reviews);
						float new_bike_racks = ((old_bike_racks*old_num_reviews)+Integer.parseInt(has_bike_racks))/(new_num_reviews);
						float new_noise_level = ((old_noise_level*old_num_reviews)+Integer.parseInt(noise_level))/(new_num_reviews);
						float new_seating_availibility=  ((old_seating_availibility*old_num_reviews)+Integer.parseInt(seating_availability))/(new_num_reviews);
						float new_overall_rating = ((old_overall_rating*old_num_reviews)+Integer.parseInt(rev_rating))/(new_num_reviews);
						
						PreparedStatement ps3 = conn.prepareStatement("UPDATE Locations SET avg_wifi= ?, avg_restrooms=?, avg_outlets = ?, avg_metro =?,"
								+ "avg_parking = ?, avg_bike_racks = ?, avg_noise = ?, avg_seating = ?, overall_rating = ?, num_reviews = ? "
								+  " WHERE location_id = ?");
						
						ps3.setFloat(1, new_wifi);
						ps3.setFloat(2, new_restrooms);
						ps3.setFloat(3, new_outlets);
						ps3.setFloat(4, new_metro);
						ps3.setFloat(5, new_parking);
						ps3.setFloat(6, new_bike_racks);
						ps3.setFloat(7, new_noise_level);
						ps3.setFloat(8, new_seating_availibility);
						ps3.setFloat(9, new_overall_rating);
						ps3.setInt(10, new_num_reviews);
						ps3.setString(11, location_id);
						
						ps3.executeUpdate();
						
						PreparedStatement query_user = conn.prepareStatement("SELECT reviews_created FROM Users WHERE user_id = ?");
						query_user.setString(1, user_id);
						rs = query_user.executeQuery();
						
						rs.next();
						int new_rev_created = rs.getInt("reviews_created") + 1;
						
						PreparedStatement update_user = conn.prepareStatement("UPDATE Users SET reviews_created = ? WHERE user_id = ?");
						update_user.setInt(1, new_rev_created);
						update_user.setString(2, user_id);
						update_user.executeUpdate();
					}
					
					response.setStatus(HttpServletResponse.SC_OK);
					
					pr.print("{\"success\": true}");
					
				}
				else {
					response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
					pr.print("{\"success\": false}");
				}
				
			}catch (SQLException sqle) {
				response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
				pr.print("{\"success\": false}");
				System.out.println("SQLE"+sqle.getMessage());
			}catch(Exception ex) {
				response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
				pr.print("{\"success\": false}");
				System.out.println("EX: " +ex.getMessage());
			}finally {
				try {
					if(rs != null) {
						rs.close();
					}
					if(st != null) {
						st.close();
					}
					if(conn != null) {
						conn.close();
					}
				}catch(SQLException sqle) {
					System.out.println( "SQLE: "+sqle.getMessage());
				}
			}
	
	}catch(Exception ex) {
		System.out.println(ex.getMessage());
	}
}

class Input{
	String user_id;
	String location_id;
	String noise_level;
	String seating_availability;
	String has_wifi;
	String has_restrooms;
	String has_outlets;
	String near_metro;
	String has_parking;
	String has_bike_racks;
	String rev_rating;
	String comment;
	Input(){
		user_id = "";
		location_id = "";
		noise_level = "";
		seating_availability = "";
		has_wifi = "";
		has_restrooms = "";
		has_outlets = "";
		near_metro = "";
		has_parking = "";
		has_bike_racks = "";
		rev_rating = "";
		comment = "";
	}
	
}
}
