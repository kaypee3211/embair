#include "task.h"
#include <stdint.h>


uint8_t LatGps[16];
//A ring buffer is a fixed-size data structure that uses a circular array with two wrapping pointers (start and end) to efficiently store and retrieve data in a first-in, first-out (FIFO) order without shifting elements in memory.
int addToStruct(ringbuff *c, uint8_t data) {
    int nextStart= (c->start + 1) % c->maxLen;
    if (nextStart == c->end) {
        return -1;
    }
    c->buffer[c->start] = data;
    c->start = nextStart;
    return 0;
}


ringbuff siema = {
    .buffer = LatGps,
    .start = 0,
    .end = 0,
    .maxLen = 16,
};
