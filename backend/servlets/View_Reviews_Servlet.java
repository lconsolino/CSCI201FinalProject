package servlets;

import java.io.*;
import java.sql.*;
import jakarta.servlet.*;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;

@WebServlet("/view_reviews")
public class View_Reviews_Servlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json");

        // Get location ID from request parameter
        String locationIdStr = request.getParameter("location_id");

        // Validate that location_id was provided
        if (locationIdStr == null || locationIdStr.isEmpty()) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"error\": \"location_id parameter is required\"}");
            return;
        }

        Connection conn = null;
        PreparedStatement ps = null;
        ResultSet rs = null;

        try {
            int locationId = Integer.parseInt(locationIdStr);

            Class.forName("com.mysql.cj.jdbc.Driver");
            conn = DriverManager.getConnection("jdbc:mysql://localhost:3306/CSCI201_PROJECT_DATABASE?"
                    + "user=root&password=N!kku72706");

            String query = "SELECT user_id, rev_rating, comment, rev_created_at FROM reviews WHERE location_id = ? ORDER BY rev_created_at DESC";
            ps = conn.prepareStatement(query);
            ps.setInt(1, locationId);
            rs = ps.executeQuery();

            // Build JSON response
            StringBuilder jsonResponse = new StringBuilder();
            jsonResponse.append("[");

            boolean firstReview = true;
            while (rs.next()) {
                if (!firstReview) {
                    jsonResponse.append(",");
                }

                int userId = rs.getInt("user_id");
                int rating = rs.getInt("rev_rating");
                String comment = rs.getString("comment");
                String commentStr = (comment != null) ? escapeJson(comment) : "";
                String createdAt = rs.getString("rev_created_at");

                jsonResponse.append("{");
                jsonResponse.append("\"user_id\": ").append(userId).append(",");
                jsonResponse.append("\"rating\": ").append(rating).append(",");
                jsonResponse.append("\"comment\": \"").append(commentStr).append("\",");
                jsonResponse.append("\"created_at\": \"").append(createdAt).append("\"");
                jsonResponse.append("}");

                firstReview = false;
            }

            jsonResponse.append("]");

            // Send response
            response.getWriter().write(jsonResponse.toString());

        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"error\": \"location_id must be a valid integer\"}");
        } catch (ClassNotFoundException e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write("{\"error\": \"Database driver not found\"}");
        } catch (SQLException e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write("{\"error\": \"Database error: " + e.getMessage() + "\"}");
            e.printStackTrace();
        } finally {
            try {
                if (rs != null) rs.close();
                if (ps != null) ps.close();
                if (conn != null) conn.close();
            } catch (SQLException e) {
                e.printStackTrace();
            }
        }
    }

    // Helper method to escape special characters in JSON
    private String escapeJson(String input) {
        if (input == null) return "";
        return input.replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", "\\n")
                    .replace("\r", "\\r")
                    .replace("\t", "\\t");
    }
}