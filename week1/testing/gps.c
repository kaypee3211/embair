#include "gps.h"
#include <stdint.h>
#include <time.h>
#include <time.h>
#include <stdio.h>


//&taking adres -> taking vlaue in this adress

int addLatLon(ringBuffer *c, float data) {
    int newStart = (c->start+1) % c->maxlen;
    if (newStart == c->tail) {
        return -1;
    }
    c->array[c->start] = data;
    c->start = newStart;
    return 0;
}

