package lu.post.eval.domain.service;

import lu.post.eval.domain.model.HeadersBO;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HTTMirrorClientImpl implements IHTTMirrorClient {



    @Override
    public List<HeadersBO> mirrorMyGetHeaders() {
        return List.of();
    }
}

