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

int pushLatLon(ringBuffer *c) {
    if (c->start == c->tail) {
        return BUFFER_FULL;
    }
    c->tail=(c->tail + 1) % c->maxlen;
    return BUFFER_OK;
}
int peekLatLon(ringBuffer *c, float *data) {
    if(c->start == c->tail) {
        return BUFFER_EMPTY;
    }
    //see last gps
    //*data -- go to data address and change value
    *data = c->array[c->tail];
    return BUFFER_OK;
}