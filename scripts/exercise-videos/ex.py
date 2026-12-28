"""Todos los ejercicios, de los archivos de cada día: ALL[nombre](rig, p) → pose, datos y músculos."""

import core, jueves, lunes, martes, miercoles, rig, sabado, viernes
from comun import key

ALL = {**lunes.ALL, **martes.ALL, **miercoles.ALL, **jueves.ALL, **viernes.ALL, **sabado.ALL, **core.ALL}

# En los días de pierna el short va corto: el de siempre tapa justo lo que hay que mostrar.
CORTO = {*miercoles.ALL, *sabado.ALL, *core.ALL}
# Cuántas poses se guardan (25 si no se aclara): la zancada son tres pasos seguidos.
PASOS = dict(zancada=61, arrastre=61, deadbug=49, vuelta=73)
_cuerpos = {}


def cuerpo(n):
    """El cuerpo que usa cada ejercicio; se arma una sola vez por cada largo de short."""
    c = n in CORTO
    if c not in _cuerpos:
        _cuerpos[c] = rig.Rig(corto=c)
    return _cuerpos[c]
