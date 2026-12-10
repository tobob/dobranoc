import java.nio.file.*;
import java.util.*;
import maestro.orchestra.yaml.YamlCommandReader;
public class Check {
  public static void main(String[] a) throws Exception {
    int bad = 0;
    for (String f : a) {
      try {
        List<?> cmds = YamlCommandReader.INSTANCE.readCommands(Paths.get(f));
        System.out.println("OK   " + f + " (" + cmds.size() + " commands)");
      } catch (Throwable t) {
        bad++;
        System.out.println("FAIL " + f + ": " + String.valueOf(t.getMessage()).split("\n")[0]);
      }
    }
    System.exit(bad == 0 ? 0 : 1);
  }
}
