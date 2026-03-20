package com.locaydo.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
import java.io.File;
import java.nio.file.Paths;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String projectDir = System.getProperty("user.dir");
        String uploadsDir = projectDir + File.separator + "uploads";
        String uploadPath = Paths.get(uploadsDir).toAbsolutePath().toUri().toString();
        if (!uploadPath.endsWith("/")) uploadPath += "/";

        System.out.println("Static resource path: " + uploadPath);

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(uploadPath);
    }
}
