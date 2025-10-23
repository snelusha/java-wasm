package org.pkg.app;

import org.teavm.jso.JSExport;
import org.teavm.jso.JSProperty;

public class Foo {
    int x = 0;

    public Foo(int x) {
        this.x = x;
    }

    @JSProperty
    @JSExport
    public int getX() {
        return x;
    }

    @JSProperty
    @JSExport
    public void setX(int x) {
        this.x = x;
    }
}
