package lu.post.eval.config;


import lu.post.eval.domain.service.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AppConfig {

    @Bean
    public IHTTMirrorClient mirrorClient() {
        return new HTTMirrorClientImpl();
    }
}


