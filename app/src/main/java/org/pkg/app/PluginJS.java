package org.pkg.app;

import org.teavm.jso.JSExport;

public class PluginJS {
    @JSExport
    public static void greet(Foo o) {
        System.out.println("Greetings from PluginJS! Foo.x = " + o.x);
    }
}
