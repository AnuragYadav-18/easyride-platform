package com.easyride.backend.admin;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AdminControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AdminService adminService;

    @Test
    void anonymousUserCannotAccessMidAdminApi() throws Exception {
        mockMvc.perform(get("/api/admin/mid-admins"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(adminService);
    }

    @Test
    @WithMockUser(roles = "USER")
    void regularUserCannotAccessMidAdminApi() throws Exception {
        mockMvc.perform(get("/api/admin/mid-admins"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    @Test
    @WithMockUser(roles = "MID_ADMIN")
    void midAdminCannotAccessMidAdminApi() throws Exception {
        mockMvc.perform(get("/api/admin/mid-admins"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    @Test
    @WithMockUser(roles = "SUPER_ADMIN")
    void superAdminCanAccessMidAdminApi() throws Exception {
        when(adminService.listMidAdmins()).thenReturn(List.of());

        mockMvc.perform(get("/api/admin/mid-admins"))
                .andExpect(status().isOk());

        verify(adminService).listMidAdmins();
    }
}
