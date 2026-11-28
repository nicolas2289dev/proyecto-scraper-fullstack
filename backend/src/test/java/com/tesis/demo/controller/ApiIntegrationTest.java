package com.tesis.demo.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tesis.demo.model.Rol;
import com.tesis.demo.model.Usuario;
import com.tesis.demo.model.UsuarioRol;
import com.tesis.demo.repository.RolRepository;
import com.tesis.demo.repository.UsuarioRepository;
import com.tesis.demo.repository.UsuarioRolRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Pruebas de integración HTTP extremo a extremo sobre controladores REST,
 * filtro JWT stateless, autorización RBAC, validación DTO y persistencia JPA.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private RolRepository rolRepository;

    @Autowired
    private UsuarioRolRepository usuarioRolRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private Usuario crearUsuarioEfimero(String email, String rawPassword, String nombreRol) {
        Rol rol = rolRepository.findByNombreRol(nombreRol)
                .orElseGet(() -> rolRepository.save(new Rol(null, nombreRol)));
        Usuario usuario = new Usuario(null, email, passwordEncoder.encode(rawPassword), "Test Integration", "ACTIVO");
        usuario = usuarioRepository.save(usuario);
        usuarioRolRepository.save(new UsuarioRol(null, usuario, rol));
        return usuario;
    }

    private String autenticar(String email, String rawPassword) throws Exception {
        String loginJson = String.format("{\"email\":\"%s\",\"password\":\"%s\"}", email, rawPassword);
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        String token = root.path("data").path("token").asText();
        assertFalse(token.isBlank());
        return token;
    }

    @Test
    void endpointsPublicosDeCatalogoRespondenOkEnTiempoAceptable() throws Exception {
        long inicioNs = System.nanoTime();

        mockMvc.perform(get("/api/v1/productos/busqueda").param("q", "picadillo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.data.content").isArray());

        long elapsedMs = (System.nanoTime() - inicioNs) / 1_000_000;
        assertTrue(elapsedMs < 3000, "La consulta pública excedió el umbral de 3 s: " + elapsedMs + " ms");

        mockMvc.perform(get("/api/v1/supermercados"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());

        mockMvc.perform(get("/api/v1/sucursales"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    void rutasProtegidasRechazanPeticionesSinTokenJwt() throws Exception {
        mockMvc.perform(get("/api/v1/listas"))
                .andExpect(status().isForbidden());
    }

    @Test
    void loginConContrasenaIncorrectaRetornaUnauthorizedControlado() throws Exception {
        crearUsuarioEfimero("badpass.int@test.com", "ClaveReal123", "USER");
        String payload = "{\"email\":\"badpass.int@test.com\",\"password\":\"ClaveErronea\"}";

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void flujoAutenticadoUsuarioPermiteCrudListasYBloqueaOperacionesAdmin() throws Exception {
        crearUsuarioEfimero("user.int@test.com", "ClaveSegura123", "USER");
        String jwtUser = autenticar("user.int@test.com", "ClaveSegura123");

        String createListPayload = "{\"nombreLista\":\"Compra Semanal Test\",\"favorita\":false}";
        MvcResult creada = mockMvc.perform(post("/api/v1/listas")
                        .header("Authorization", "Bearer " + jwtUser)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createListPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.data.nombreLista").value("Compra Semanal Test"))
                .andReturn();

        long listaId = objectMapper.readTree(creada.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(get("/api/v1/listas")
                        .header("Authorization", "Bearer " + jwtUser))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(listaId));

        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/v1/productos/1")
                        .header("Authorization", "Bearer " + jwtUser))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void flujoAutenticadoAdminSuperaAutorizacionYValidaContratoDto() throws Exception {
        crearUsuarioEfimero("admin.int@test.com", "ClaveAdmin123", "ADMIN");
        String jwtAdmin = autenticar("admin.int@test.com", "ClaveAdmin123");

        mockMvc.perform(post("/api/v1/productos")
                        .header("Authorization", "Bearer " + jwtAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }
}
