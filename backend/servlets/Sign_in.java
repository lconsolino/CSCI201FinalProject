package servlets;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@WebServlet("/sign_in")
public class Sign_In extends HttpServlet {
	private static final long serialVersionUID = 1L;
	protected void service(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException{
		
		response.setContentType("application/json");
		
		String usc_email = request.getParameter("usc_email");
		String sso = request.getParameter("sso");
		

		PrintWriter pr = response.getWriter();
		Connection conn = null;
		Statement st = null;
		ResultSet rs = null;
		try {
			Class.forName("com.mysql.cj.jdbc.Driver");
			conn = DriverManager.getConnection("jdbc:mysql://localhost/CSCI201_Project_Database?user=root&password=root");
			
			
			if(Integer.parseInt(sso) == 1) {
				PreparedStatement ps = conn.prepareStatement("SELECT user_id FROM Users WHERE usc_email = ?");
				ps.setString(1,usc_email);
				rs = ps.executeQuery();
				if(rs.next()) {
					int user_id = rs.getInt("user_id");
					response.setStatus(HttpServletResponse.SC_OK);
					pr.print("{\"sso\": true, \"user_id\":" + user_id+", \"login_success\":true}");
					pr.close();
					
					
				}
				else {
					int index =usc_email.indexOf("@");
					String username = usc_email.substring(0, index);
					PreparedStatement add_user = conn.prepareStatement("INSERT INTO Users(user_name, usc_email) VALUES(?,?)");
					add_user.setString(1, username);
					add_user.setString(2, usc_email);
					add_user.executeUpdate();
					
					PreparedStatement get_id = conn.prepareStatement("SELECT user_id FROM Users WHERE usc_email = ?");
					get_id.setString(1,usc_email);
					rs=get_id.executeQuery();
					rs.next();
					int user_id = rs.getInt("user_id");
					response.setStatus(HttpServletResponse.SC_OK);
					pr.print("{\"sso\": true, \"user_id\":" + user_id+", \"login_success\":true}");
					pr.close();
				}
			}
			else {
				String password = request.getParameter("password");
				PreparedStatement check_password = conn.prepareStatement("SELECT user_id, password FROM Users WHERE usc_email = ?");
				check_password.setString(1, usc_email);
				
				rs = check_password.executeQuery();
				if(rs.next()) {
					String real_password = rs.getString("password");
					if(password.equals(real_password)) {
						int user_id = rs.getInt("user_id");
						response.setStatus(HttpServletResponse.SC_OK);
						pr.print("{\"sso\": false, \"user_id\":" + user_id+", \"login_success\":true}");
						pr.close();
					}
					else {
						response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
						pr.print("{\"sso\": false, \"user_id\": null, \"login_success\":false}");
						pr.close();

					}
				}
				else {
					int index = usc_email.indexOf("@");
					String username = usc_email.substring(0, index);
					PreparedStatement add_user = conn.prepareStatement("INSERT INTO Users(user_name, usc_email, password) VALUES(?,?,?)");
					add_user.setString(1, username);
					add_user.setString(2, usc_email);
					add_user.setString(3, password);
					add_user.executeUpdate();
					
					PreparedStatement get_id = conn.prepareStatement("SELECT user_id FROM Users WHERE usc_email = ?");
					get_id.setString(1,usc_email);
					rs=get_id.executeQuery();
					rs.next();
					int user_id = rs.getInt("user_id");
					response.setStatus(HttpServletResponse.SC_OK);
					pr.print("{\"sso\": false, \"user_id\":" + user_id+", \"login_success\":true}");
					pr.close();
				}
			}
			
		}catch (SQLException sqle) {
			System.out.println("SQLE"+sqle.getMessage());
			response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
			pr.print("{\"sso\": null, \"user_id\":null,\"login_success\":false}");

		}catch(Exception ex) {
			System.out.println("EX: " +ex.getMessage());
			response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
			pr.print("{\"sso\": null, \"user_id\":null,\"login_success\":false}");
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
	}
}
