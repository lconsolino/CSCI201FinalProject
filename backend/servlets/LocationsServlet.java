package servlets;

import java.io.IOException;

import java.sql.*;

//use GSON to avoid edge cases where strings have quotes
import com.google.gson.JsonObject;
import com.google.gson.JsonArray;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;

@WebServlet(urlPatterns = "/map_locations")
public class LocationsServlet extends HttpServlet{
	private static final long serialVersionUID = 1L;
	
	protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
		
		response.setContentType("application/json");
		
		JsonObject results = new JsonObject();
		ResultSet rs = null;
		Connection conn = null;
		Statement stmt = null;
		
		try {
			//change if needed
			Class.forName("com.mysql.cj.jdbc.Driver");
			conn = DriverManager.getConnection("jdbc:mysql://localhost/CSCI201_PROJECT_DATABASE?"
					+ "user=root&password=root");
			String sql = "SELECT * FROM locations";
			stmt = conn.createStatement();
			rs = stmt.executeQuery(sql);

			JsonArray locations = new JsonArray();
			while(rs.next()){
				JsonObject locationInfo = new JsonObject();
				locationInfo.addProperty("LocationId", rs.getInt("location_id"));
				locationInfo.addProperty("Latitude", rs.getFloat("latitude"));
				locationInfo.addProperty("Longitude", rs.getFloat("longitude"));
				locationInfo.addProperty("Name", rs.getString("location_name"));
				locationInfo.addProperty("Description", rs.getString("description"));
				locationInfo.addProperty("Wifi", rs.getFloat("avg_wifi"));
				locationInfo.addProperty("Restrooms", rs.getFloat("avg_restrooms"));
				locationInfo.addProperty("Outlets", rs.getFloat("avg_outlets"));
				locationInfo.addProperty("Metro", rs.getFloat("avg_metro"));
				locationInfo.addProperty("Parking", rs.getFloat("avg_parking"));
				locationInfo.addProperty("Bikes", rs.getFloat("avg_bike_racks"));
				locationInfo.addProperty("Noise", rs.getFloat("avg_noise"));
				locationInfo.addProperty("Seating", rs.getFloat("avg_seating"));
				locationInfo.addProperty("Rating", rs.getFloat("overall_rating"));
				locationInfo.addProperty("NumReviews", rs.getInt("num_reviews"));
				locations.add(locationInfo);
			}
			results.add("Locations", locations);
			results.addProperty("success", "true");
			response.setStatus(HttpServletResponse.SC_OK);
			response.getWriter().println(results.toString());
			
		}catch (SQLException sqle) {
			//sqle.printStackTrace();
			response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
			response.getWriter().println("{\"success\":\"false\"}");
			System.out.println("SQL Exception: " + sqle.getMessage());
			return;
			
		} catch(ClassNotFoundException cnfe) {
			//cnfe.printStackTrace();
			response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
			response.getWriter().println("{\"success\":\"false\"}");
			System.out.println("Class Not Found Exception: " + cnfe.getMessage());
			return;
			
		} finally {
			try {
				if(rs != null) {
					rs.close();
				}
				if(conn != null) {
					conn.close();
				}
				if(stmt != null) {
					stmt.close();
				}
			}catch(SQLException sqle) {
				System.out.println("SQL Exception: " + sqle.getMessage());
			}
		}
		
	}
	
}

