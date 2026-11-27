#include "task.h"
#include <stdint.h>


int addToStruct(ringbuff *c, uint8_t data) {
    int nextStart= (c-> start + 1) %c->maxLen;
    if (nextStart == c->end) {
        return -1;
    }
    c->buffer[c->start] = data;
    c->start = nextStart;
    return 0;
}