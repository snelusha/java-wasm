package org.pkg.app;

import org.teavm.jso.JSBody;
import org.teavm.jso.JSBodyImport;

public class PluginJava {
    @JSBody(imports = @JSBodyImport(alias = "m", fromModule = "./plugin.js"), params = {
            "o" }, script = "return m.greet(o);")
    public static native void greet(Foo o);
}
