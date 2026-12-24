package check;
import module java.base;
import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.*;
import com.nimbusds.jose.jwk.*;
import com.nimbusds.jose.jwk.gen.*;
import com.nimbusds.jwt.*;
import com.sun.net.httpserver.HttpServer;
/** A small sign-in service, with real keys and signatures. */
public class Issuer {
  public static final String URL = "http://localhost:4021";
  static final ECKey KEY; static final ECKey OTHER;
  static {
    try {
      KEY = new ECKeyGenerator(Curve.P_256).keyID("k1").algorithm(JWSAlgorithm.ES256).generate(); OTHER = new ECKeyGenerator(Curve.P_256).keyID("k1").generate();
      var server = HttpServer.create(new InetSocketAddress(4021), 0);
      server.createContext("/", x -> {
        String path = x.getRequestURI().getPath();
        String body = path.contains("jwks") ? new JWKSet(KEY.toPublicJWK()).toString() : "{\"issuer\":\"" + URL + "\",\"jwks_uri\":\"" + URL + "/jwks\"}";
        x.getResponseHeaders().add("Content-Type", "application/json"); x.sendResponseHeaders(200, body.length()); x.getResponseBody().write(body.getBytes()); x.close();
      });
      server.start();
    } catch (Exception e) { throw new IllegalStateException(e); }
  }
  public static String token(String user, String scope) { return token(user, scope, URL, "shopping-api", 300, false); }
  public static String token(String user, String scope, String issuer, String audience, int seconds, boolean wrongKey) {
    try {
      var jwt = new SignedJWT(new JWSHeader.Builder(JWSAlgorithm.ES256).keyID("k1").build(), new JWTClaimsSet.Builder().subject(user).issuer(issuer).audience(audience).claim("scope", scope).issueTime(new Date()).expirationTime(Date.from(Instant.now().plusSeconds(seconds))).build());
      jwt.sign(new ECDSASigner(wrongKey ? OTHER : KEY)); return "Bearer " + jwt.serialize();
    } catch (Exception e) { throw new IllegalStateException(e); }
  }
}
