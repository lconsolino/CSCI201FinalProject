package servlets;

import java.io.IOException;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;

@WebServlet("/sso-user")
public class SSOUserServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        response.setContentType("application/json");
        String eppn = request.getHeader("eppn");
        if (eppn == null) eppn = request.getRemoteUser();
        response.getWriter().print("{\"email\":\"" + (eppn != null ? eppn : "") + "\"}");
    }
}