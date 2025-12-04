package servlets;

import java.io.IOException;

import java.sql.*;

import com.google.gson.JsonObject;


import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;

@WebServlet("/userInfo")
public class UserServlet extends HttpServlet{
	private static final long serialVersionUID = 1L;
	
	protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
		
		response.setContentType("application/json");
		
		
		JsonObject res = new JsonObject();
		String userIdParam = request.getParameter("userId");
		int userId;
		try {
			userId = Integer.parseInt(userIdParam);
            //realistically will never trigger this exception
		}catch(NumberFormatException nfe) {
			response.getWriter().println("{\"success\":\"false\"}");
			response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
			System.out.println(nfe.getMessage());
			return;
		}
		
		Connection conn = null;
		ResultSet rs = null;
		PreparedStatement ps = null;
		try {
			//change as needed
			Class.forName("com.mysql.cj.jdbc.Driver");
			conn = DriverManager.getConnection("jdbc:mysql://localhost/CSCI201_PROJECT_DATABASE?"
					+ "user=root&password=root");
			
			
			String sql = "SELECT * FROM users WHERE user_id = ?";
			ps = conn.prepareStatement(sql);
			ps.setInt(1, userId);
			rs = ps.executeQuery();
			if(!rs.next()) {
				response.getWriter().println("{\"success\":\"false\"}");
				response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
				return;
			}else {
				res.addProperty("username", rs.getString("user_name"));
				res.addProperty("email", rs.getString("usc_email"));
				res.addProperty("reviewsCreated", rs.getInt("reviews_created"));
			}
			res.addProperty("success", "true");
			response.setStatus(HttpServletResponse.SC_OK);
			response.getWriter().println(res.toString());
			
		}catch(ClassNotFoundException cnfe) {
			response.getWriter().println("{\"success\":\"false\"}");
			response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
			System.out.println("CNFE: " + cnfe.getMessage());
			return;
		}catch(SQLException sqle) {
			response.getWriter().println("{\"success\":\"false\"}");
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
			System.out.println("SQLE: " + sqle.getMessage());
			return;
		}finally {
			try {
				if(rs != null) {
					rs.close();
				}
				if(conn != null) {
					conn.close();
				}
				if(ps != null) {
					ps.close();
				}
			}catch(SQLException sqle) {
				System.out.println("SQL Exception: " + sqle.getMessage());
			}
		}
		
		
	}
}
	
